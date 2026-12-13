import shader from './rim.wgsl?raw';
import type {Scene, Renderer} from './backdrop';

export async function createWebGPU(canvas: HTMLCanvasElement, onFailure: () => void): Promise<Renderer | undefined> {
    const adapter = await navigator.gpu?.requestAdapter();
    // Software adapters can complete render passes without presenting their
    // canvas (e.g. headless SwiftShader). Prefer the browser's WebGL path.
    if (!adapter || adapter.info?.isFallbackAdapter) return;
    const context = canvas.getContext('webgpu');
    if (!context) return;
    const device = await adapter.requestDevice();
    const format = navigator.gpu.getPreferredCanvasFormat();
    const module = device.createShaderModule({code: shader});
    let pipeline: GPURenderPipeline;
    try {
        pipeline = await device.createRenderPipelineAsync({
            layout: 'auto',
            vertex: {module, entryPoint: 'vs'},
            fragment: {module, entryPoint: 'fs', targets: [{format}]},
            primitive: {topology: 'triangle-strip'},
        });
        context.configure({device, format, alphaMode: 'premultiplied'});
    } catch {
        device.destroy();
        return;
    }
    device.lost.then(onFailure);
    device.addEventListener('uncapturederror', onFailure);
    const localContexts = new WeakMap<HTMLCanvasElement, GPUCanvasContext>();
    const sampler = device.createSampler({minFilter: 'linear', magFilter: 'linear'});
    const textures = new Map<ImageData | HTMLImageElement, GPUTexture>();
    const bindings = new Map<HTMLElement, {buffer: GPUBuffer; group: GPUBindGroup}>();

    function texture(source: HTMLImageElement | ImageData) {
        const existing = textures.get(source);
        if (existing) return existing;
        const width = source instanceof ImageData ? source.width : source.naturalWidth;
        const height = source instanceof ImageData ? source.height : source.naturalHeight;
        const size = {width, height};
        const result = device.createTexture({
            size, format: 'rgba8unorm',
            usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT,
        });
        if (source instanceof ImageData) {
            device.queue.writeTexture({texture: result}, source.data, {bytesPerRow: width * 4}, size);
        } else {
            device.queue.copyExternalImageToTexture({source}, {texture: result}, size);
        }
        textures.set(source, result);
        return result;
    }

    return {
        limit: device.limits.maxTextureDimension2D,
        draw({width, height, image, cover, items}: Scene, target?: HTMLCanvasElement) {
            let output = context;
            if (target) {
                const previous = localContexts.get(target);
                if (previous) output = previous;
                else {
                    const local = target.getContext('webgpu');
                    if (!local) return false;
                    local.configure({device, format, alphaMode: 'premultiplied'});
                    localContexts.set(target, local);
                    output = local;
                }
            }
            const encoder = device.createCommandEncoder();
            const pass = encoder.beginRenderPass({colorAttachments: [{
                view: output.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store',
                clearValue: [0, 0, 0, 0],
            }]});
            pass.setPipeline(pipeline);
            const data = new Float32Array(16);
            data.set([width, height]);
            data.set(cover, 8);
            for (const item of items) {
                let binding = bindings.get(item.node);
                if (!binding) {
                    const buffer = device.createBuffer({size: data.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST});
                    const group = device.createBindGroup({
                        layout: pipeline.getBindGroupLayout(0),
                        entries: [
                            {binding: 0, resource: {buffer}},
                            {binding: 1, resource: sampler},
                            {binding: 2, resource: texture(image).createView()},
                            {binding: 3, resource: texture(item.map).createView()},
                        ],
                    });
                    binding = {buffer, group};
                    bindings.set(item.node, binding);
                }
                data.set(item.edge, 2);
                data.set(item.rect, 4);
                data.set(item.depth, 12);
                device.queue.writeBuffer(binding.buffer, 0, data);
                pass.setBindGroup(0, binding.group);
                pass.draw(4, 4);
            }
            pass.end();
            device.queue.submit([encoder.finish()]);
            return true;
        },
        prune(keep, nodes) {
            let reset = false;
            for (const [source, resource] of textures) {
                if (keep.has(source)) continue;
                if (source instanceof HTMLImageElement) reset = true;
                resource.destroy();
                textures.delete(source);
            }
            for (const [node, binding] of bindings) {
                if (!reset && nodes.has(node)) continue;
                binding.buffer.destroy();
                bindings.delete(node);
            }
        },
        dispose() {
            context.unconfigure();
            device.destroy();
        },
    };
}

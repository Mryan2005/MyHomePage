import type {Renderer} from './backdrop';

const vertex = `#version 300 es
uniform vec2 panelSize;
uniform vec4 rect;
uniform vec2 edge;
out vec2 uv;
void main() {
    // Four non-overlapping strips. No fragments in the flat interior.
    vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1);
    if (gl_InstanceID < 2) {
        p.y = p.y * edge.y + float(gl_InstanceID) * (1.0 - edge.y);
    } else {
        p.y = mix(edge.y, 1.0 - edge.y, p.y);
        p.x = p.x * edge.x + float(gl_InstanceID - 2) * (1.0 - edge.x);
    }
    uv = p;
    vec2 xy = (rect.xy + p * rect.zw) / panelSize;
    gl_Position = vec4(xy * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
}`;

const fragment = `#version 300 es
precision highp float;
uniform sampler2D wallpaper;
uniform sampler2D offsets;
uniform vec4 rect;
uniform vec4 cover;
uniform vec2 depth;
in vec2 uv;
out vec4 color;
void main() {
    vec4 map = texture(offsets, uv);
    vec2 delta = (map.rg * 255.0 - 128.0) / 127.0;
    if (map.b == 0.0) discard;
    vec2 screen = rect.xy + uv * rect.zw;
    vec2 sampleUV = (screen + delta * depth - cover.xy) / cover.zw;
    color = vec4(texture(wallpaper, sampleUV).rgb, map.b);
}`;

export function createWebGL(canvas: HTMLCanvasElement | OffscreenCanvas): Renderer | undefined {
    const gl = canvas.getContext('webgl2', {antialias: false, depth: false, premultipliedAlpha: false});
    if (!gl || gl.isContextLost()) return;
    const program = gl.createProgram();
    if (!program) return;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
        const shader = gl.createShader(type);
        if (!shader) return;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return;
    }
    gl.useProgram(program);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const panelSize = uniform('panelSize'), cover = uniform('cover');
    const rect = uniform('rect'), edge = uniform('edge'), depth = uniform('depth');
    gl.uniform1i(uniform('wallpaper'), 0);
    gl.uniform1i(uniform('offsets'), 1);
    const limit = Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE), ...gl.getParameter(gl.MAX_VIEWPORT_DIMS));
    const textures = new Map<ImageData | HTMLImageElement, WebGLTexture>();
    const bind = (source: HTMLImageElement | ImageData, unit: number) => {
        gl.activeTexture(unit);
        const cached = textures.get(source);
        if (cached) {
            gl.bindTexture(gl.TEXTURE_2D, cached);
            return;
        }
        const texture = gl.createTexture();
        if (!texture) throw new Error('Texture allocation failed');
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
        textures.set(source, texture);
        if (gl.getError() !== gl.NO_ERROR) throw new Error('Texture upload failed');
    };

    // Keep a single small scratch context. Transferring a finished rim avoids
    // synchronous GPU-to-CPU readbacks while the full panel stays untouched.
    let scratch: OffscreenCanvas | undefined;
    let local: Renderer | undefined;
    return {
        limit,
        draw(scene, target) {
            if (target) {
                const output = target.getContext('bitmaprenderer');
                if (!output || typeof OffscreenCanvas === 'undefined') return false;
                scratch ??= new OffscreenCanvas(target.width, target.height);
                local ??= createWebGL(scratch);
                if (scratch.width !== target.width) scratch.width = target.width;
                if (scratch.height !== target.height) scratch.height = target.height;
                if (!local?.draw(scene)) return false;
                output.transferFromImageBitmap(scratch.transferToImageBitmap());
                return true;
            }
            const {width: w, height: h} = canvas;
            if (gl.isContextLost() || gl.drawingBufferWidth !== w || gl.drawingBufferHeight !== h) return false;
            gl.viewport(0, 0, w, h);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.uniform2f(panelSize, scene.width, scene.height);
            gl.uniform4fv(cover, scene.cover);
            bind(scene.image, gl.TEXTURE0);
            for (const item of scene.items) {
                bind(item.map, gl.TEXTURE1);
                gl.uniform4fv(rect, item.rect);
                gl.uniform2fv(depth, item.depth);
                gl.uniform2fv(edge, item.edge);
                gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 4);
            }
            return true;
        },
        prune(keep, nodes) {
            local?.prune(keep, nodes);
            for (const [source, texture] of textures) {
                if (keep.has(source)) continue;
                gl.deleteTexture(texture);
                textures.delete(source);
            }
        },
    };
}

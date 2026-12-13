import {schedulePaint} from './frame';

// One compositor for surfaces directly above the fixed, center/cover wallpaper.
// Floating controls must keep using the browser's actual composited backdrop.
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

function createRenderer(canvas: HTMLCanvasElement) {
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

    return {
        draw(panel: HTMLElement, image: HTMLImageElement) {
            const bounds = panel.getBoundingClientRect();
            // Keep fractional dimensions when CSS percentages fall between pixels.
            const width = bounds.width - 2 * panel.clientLeft, height = bounds.height - 2 * panel.clientTop;
            if (width <= 0 || height <= 0 || gl.isContextLost()) return false;
            // Limit the backing store even on long mobile pages at high DPR.
            const density = Math.min(devicePixelRatio, 2, limit / Math.max(width, height),
                Math.sqrt(4_000_000 / (width * height)));
            const w = Math.round(width * density), h = Math.round(height * density);
            if (canvas.width !== w) canvas.width = w;
            if (canvas.height !== h) canvas.height = h;
            if (gl.drawingBufferWidth !== w || gl.drawingBufferHeight !== h) return false;
            gl.viewport(0, 0, w, h);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.uniform2f(panelSize, width, height);
            const scale = Math.max(innerWidth / image.naturalWidth, innerHeight / image.naturalHeight);
            const iw = image.naturalWidth * scale, ih = image.naturalHeight * scale;
            const x = bounds.left + panel.clientLeft, y = bounds.top + panel.clientTop;
            gl.uniform4f(cover, (innerWidth - iw) / 2 - x, (innerHeight - ih) / 2 - y, iw, ih);
            bind(image, gl.TEXTURE0);
            for (const [node, rim] of surfaces) {
                const box = node.getBoundingClientRect();
                const left = box.left - x, top = box.top - y;
                if (!box.width || !box.height || top >= height || top + box.height <= 0) continue;
                bind(rim.map, gl.TEXTURE1);
                gl.uniform4f(rect, left, top, box.width, box.height);
                gl.uniform2f(depth, rim.depth, rim.depth / (rim.stretch * rim.stretch));
                gl.uniform2f(edge, Math.min(.5, rim.band / box.width), Math.min(.5, rim.band / box.height));
                gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 4);
            }
            return true;
        },
        prune() {
            const keep = new Set(Array.from(surfaces.values(), s => s.map));
            for (const [source, texture] of textures) {
                if (source === background || (source instanceof ImageData && keep.has(source))) continue;
                gl.deleteTexture(texture);
                textures.delete(source);
            }
        },
    };
}

const surfaces = new Map<HTMLElement, {map: ImageData; band: number; depth: number; stretch: number}>();
let background: HTMLImageElement | undefined;
let canvas: HTMLCanvasElement | undefined;
let renderer: ReturnType<typeof createRenderer>;
let failed = false;

function fallback() {
    canvas?.remove();
    for (const node of surfaces.keys()) node.removeAttribute('data-webgl');
}

function schedule() {
    if (!failed && background && surfaces.size) schedulePaint(draw);
}

function onScroll(event: Event) {
    const target = event.target;
    // A scroll inside an article or the navigation does not move the panel.
    if (target instanceof Element) {
        for (const node of surfaces.keys()) {
            if (target.contains(node)) return schedule();
        }
    } else schedule();
}

function draw() {
    if (!background || !surfaces.size || failed) return;
    const panel = surfaces.keys().next().value?.closest<HTMLElement>('.glass-panel');
    if (!panel) return;
    try {
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.className = 'glass-backdrop';
            canvas.setAttribute('aria-hidden', 'true');
            canvas.addEventListener('webglcontextlost', event => {
                event.preventDefault();
                failed = true;
                renderer = undefined;
                fallback();
            });
            canvas.addEventListener('webglcontextrestored', () => {
                failed = false;
                schedule();
            });
        }
        renderer ??= createRenderer(canvas);
        if (!renderer) {
            failed = true;
            fallback();
            return;
        }
        if (!renderer.draw(panel, background)) return fallback();
        if (canvas.parentElement !== panel) panel.prepend(canvas);
        for (const node of surfaces.keys()) {
            if (!node.hasAttribute('data-webgl')) node.setAttribute('data-webgl', '');
        }
    } catch {
        failed = true;
        fallback();
    }
}

export function setWallpaperTexture(image?: HTMLImageElement) {
    if (background === image) return;
    background = image;
    renderer?.prune();
    fallback();
    schedule();
}

export function registerBackdrop(node: HTMLElement, map: ImageData, band: number, depth: number) {
    const rim = {map, band, depth, stretch: 1};
    if (!surfaces.size) {
        window.addEventListener('resize', schedule);
        document.addEventListener('scroll', onScroll, true);
    }
    surfaces.set(node, rim);
    schedule();
    return {
        stretch(value: number) {
            rim.stretch = value;
            schedule();
        },
        remove() {
            surfaces.delete(node);
            node.removeAttribute('data-webgl');
            renderer?.prune();
            if (!surfaces.size) {
                window.removeEventListener('resize', schedule);
                document.removeEventListener('scroll', onScroll, true);
                canvas?.remove();
            } else schedule();
        },
    };
}

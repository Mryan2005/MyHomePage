import {schedulePaint} from './frame';
import {createWebGL} from './webgl';
import {createWebGPU} from './webgpu';

type Rim = {map: ImageData; band: number; depth: number; stretch: number; local?: HTMLCanvasElement; last?: string};
type Item = {node: HTMLElement; map: ImageData; rect: number[]; edge: number[]; depth: number[]};
export interface Scene {
    width: number;
    height: number;
    image: HTMLImageElement;
    cover: number[];
    items: Item[];
}
export interface Renderer {
    limit: number;
    draw(scene: Scene, target?: HTMLCanvasElement): boolean;
    prune(keep: Set<ImageData | HTMLImageElement>, nodes: Map<HTMLElement, Rim>): void;
    dispose?(): void;
}

// One device for all direct views of the wallpaper. Floating controls (Finder
// sidebar, notification, nav lens) keep sampling the live browser backdrop.
const surfaces = new Map<HTMLElement, Rim>();
let background: HTMLImageElement | undefined;
let canvas: HTMLCanvasElement | undefined;
let renderer: Renderer | undefined;
let backend: 'pending' | 'webgpu' | 'webgl2' | 'svg' = 'pending';
let initializing = false;
let panelDirty = true;

function fallback() {
    panelDirty = true;
    canvas?.remove();
    for (const [node, rim] of surfaces) {
        node.removeAttribute('data-gpu');
        if (rim.local) {
            rim.local.remove();
            rim.local = newCanvas();
            rim.last = undefined;
        }
    }
}

function schedule() {
    if (backend === 'svg' || !background || !surfaces.size) return;
    if (!canvas) return initialize();
    schedulePaint(draw);
}

function prune() {
    if (!renderer) return;
    const keep = new Set<ImageData | HTMLImageElement>();
    if (background) keep.add(background);
    for (const rim of surfaces.values()) keep.add(rim.map);
    renderer.prune(keep, surfaces);
}

function newCanvas() {
    const layer = document.createElement('canvas');
    layer.className = 'glass-backdrop';
    layer.setAttribute('aria-hidden', 'true');
    return layer;
}

function useWebGL() {
    if (backend === 'webgl2' || backend === 'svg') return;
    backend = 'webgl2';
    fallback();
    renderer?.dispose?.();
    renderer = undefined;
    const layer = canvas = newCanvas();
    layer.dataset.backend = backend;
    layer.addEventListener('webglcontextlost', event => {
        event.preventDefault();
        backend = 'svg';
        renderer = undefined;
        fallback();
    });
    layer.addEventListener('webglcontextrestored', () => {
        backend = 'webgl2';
        schedule();
    });
    schedule();
}

function initialize() {
    if (!navigator.gpu) return useWebGL();
    if (initializing) return;
    initializing = true;
    const layer = newCanvas();
    createWebGPU(layer, useWebGL).then(gpu => {
        if (!gpu) return useWebGL();
        if (backend !== 'pending') return gpu.dispose?.();
        backend = 'webgpu';
        layer.dataset.backend = backend;
        canvas = layer;
        renderer = gpu;
        schedule();
    }, useWebGL);
}

function redrawPanel() {
    panelDirty = true;
    schedule();
}

function onScroll(event: Event) {
    const target = event.target;
    if (!(target instanceof Element)) return redrawPanel();
    let local = false;
    for (const [node, rim] of surfaces) {
        if (!target.contains(node)) continue;
        if (!rim.local) return redrawPanel();
        local = true;
    }
    if (local) schedule();
}

function compose(panel: HTMLElement, image: HTMLImageElement, layer: HTMLCanvasElement, gpu: Renderer) {
    const bounds = panel.getBoundingClientRect();
    const width = bounds.width - 2 * panel.clientLeft, height = bounds.height - 2 * panel.clientTop;
    if (width <= 0 || height <= 0) return false;
    const density = Math.min(devicePixelRatio, 2, gpu.limit / Math.max(width, height),
        Math.sqrt(4_000_000 / (width * height)));
    const w = Math.round(width * density), h = Math.round(height * density);
    if (layer.width !== w || layer.height !== h) {
        panelDirty = true;
        layer.width = w;
        layer.height = h;
    }
    const scale = Math.max(innerWidth / image.naturalWidth, innerHeight / image.naturalHeight);
    const iw = image.naturalWidth * scale, ih = image.naturalHeight * scale;
    const x = bounds.left + panel.clientLeft, y = bounds.top + panel.clientTop;
    const cover = [(innerWidth - iw) / 2 - x, (innerHeight - ih) / 2 - y, iw, ih];
    const scene: Scene = {width, height, image, cover, items: []};
    for (const [node, rim] of surfaces) {
        // Local layers are animated by the compositor. Sample their resting
        // coordinates once, then refresh only on scroll/resize or wallpaper change.
        const box = (rim.local ? node.parentElement! : node).getBoundingClientRect();
        const left = box.left - x, top = box.top - y;
        if (!box.width || !box.height || top >= height || top + box.height <= 0) continue;
        const item = {
            node, map: rim.map, rect: [left, top, box.width, box.height],
            depth: [rim.depth, rim.depth / (rim.stretch * rim.stretch)],
            edge: [Math.min(.5, rim.band / box.width), Math.min(.5, rim.band / box.height)],
        };
        if (!rim.local) {
            scene.items.push(item);
            continue;
        }
        const local = rim.local;
        const key = [box.x, box.y, box.width, box.height, iw, ih, x, y, density].join('/');
        if (rim.last === key) continue;
        item.rect[0] = item.rect[1] = 0;
        local.width = Math.round(box.width * density);
        local.height = Math.round(box.height * density);
        const drawn = gpu.draw({
            width: box.width, height: box.height, image,
            cover: [cover[0] - left, cover[1] - top, iw, ih], items: [item],
        }, local);
        if (drawn) {
            rim.last = key;
            if (!local.parentElement) node.prepend(local);
        } else local.remove();
    }
    if (!panelDirty) return true;
    if (!gpu.draw(scene)) return false;
    panelDirty = false;
    return true;
}

function draw() {
    if (!background || !surfaces.size || backend === 'svg') return;
    if (!canvas) return;
    // A previous page can retain a fading reading layer in a detached subtree.
    const panel = Array.from(surfaces.keys()).find(node => node.isConnected)?.closest<HTMLElement>('.glass-panel');
    if (!panel) return fallback();
    try {
        renderer ??= createWebGL(canvas);
        if (!renderer) {
            backend = 'svg';
            return fallback();
        }
        if (!compose(panel, background, canvas, renderer)) return fallback();
        if (canvas.parentElement !== panel) panel.prepend(canvas);
        for (const [node, rim] of surfaces) {
            node.toggleAttribute('data-gpu', !rim.local || !!rim.local.parentElement);
        }
    } catch {
        if (backend === 'webgpu') return useWebGL();
        backend = 'svg';
        fallback();
    }
}

export function setWallpaperTexture(image?: HTMLImageElement) {
    if (background === image) return;
    background = image;
    prune();
    fallback();
    schedule();
}

export function registerBackdrop(node: HTMLElement, map: ImageData, band: number, depth: number, local = false) {
    const rim = {map, band, depth, stretch: 1, local: local ? newCanvas() : undefined};
    if (!surfaces.size) {
        window.addEventListener('resize', redrawPanel);
        document.addEventListener('scroll', onScroll, true);
    }
    surfaces.set(node, rim);
    if (local) schedule();
    else redrawPanel();
    return {
        stretch(value: number) {
            if (local) return;
            rim.stretch = value;
            redrawPanel();
        },
        remove() {
            surfaces.delete(node);
            node.removeAttribute('data-gpu');
            rim.local?.remove();
            prune();
            if (!surfaces.size) {
                window.removeEventListener('resize', redrawPanel);
                document.removeEventListener('scroll', onScroll, true);
                canvas?.remove();
            } else if (!local) redrawPanel();
        },
    };
}

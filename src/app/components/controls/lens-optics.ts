import {rasterRim} from '../../../../assembly/rim';
import init from '../../../../assembly/rim.wasm?init';

interface Kernel {
    memory: WebAssembly.Memory;
    table: WebAssembly.Global;
    offsets: WebAssembly.Global;
    lighting: WebAssembly.Global;
    render(w: number, h: number, width: number, height: number, radius: number,
           rim: number, depth: number, exponent: number): void;
}

let kernel: Kernel | undefined;

// Do not block first paint or SSR on downloading the kernel.
export async function loadOptics() {
    try {
        const instance = await init({env: {abort() { throw new Error('WASM optics failed'); }}});
        kernel = instance.exports as unknown as Kernel;
    } catch {
        // WebAssembly may be restricted by CSP. The same source runs as JS.
    }
}

// Normal incidence from air into water, with a flat base against the backdrop.
export const waterIndex = 1.333;

// A flattened elliptical cap h = depth * sqrt(1-u^4). Its derivative
// gives the normal; both offset and its derivative vanish at the plateau.
export function ray(distance: number, rim: number, depth: number, index = waterIndex) {
    const u = Math.max(0, Math.min(1, 1 - distance / rim));
    const height = Math.sqrt(1 - u ** 4);
    const incident = Math.atan2(2 * depth * u ** 3, rim * height);
    const sin = Math.sin(incident);
    const cos = Math.cos(incident);
    const transmitted = Math.asin(sin / index);
    const ct = Math.cos(transmitted);
    const rs = (cos - index * ct) / (cos + index * ct);
    const rp = (index * cos - ct) / (index * cos + ct);
    const fresnel = (rs * rs + rp * rp) / 2;
    const path = depth * height / ct;
    // Single scattering along the transmitted path, localized to the meniscus.
    const scatter = (1 - Math.exp(-.024 * path)) * sin * sin;
    return {sin, cos, fresnel, scatter, offset: depth * height * Math.tan(incident - transmitted)};
}

// Approximate the scattered rays by their mean offset along the surface
// normal. The 1:2:1 kernel is exact for a locally linear backdrop and avoids
// convolving the entire live backdrop on every frame.
export function rimProfile(rim: number, depth: number) {
    const samples = Array.from({length: 257}, (_, i) => ray(rim * i / 256, rim, depth));
    const step = Math.round(256 / rim);
    return samples.map((sample, i) => {
        const left = samples[Math.max(0, i - step)].offset;
        const right = samples[Math.min(256, i + step)].offset;
        const offset = sample.offset + sample.scatter * (left + right - 2 * sample.offset) / 4;
        return {...sample, offset};
    });
}

// Share displacement textures and lighting for repeated rows and buttons.
const resting = new Map<string, {highlights: ImageData; map: ImageData; url: string}>();
let bytes = 0;
const budget = 12 * 1024 * 1024;

export function renderRim(light: HTMLCanvasElement, width: number, height: number, radius: number,
                          rim: number, depth: number, exponent = 2) {
    const ratio = Math.min(2, Math.max(1, window.devicePixelRatio), Math.sqrt(1000000 / (width * height)), 4096 / Math.max(width, height));
    const w = light.width = Math.ceil(width * ratio);
    const h = light.height = Math.ceil(height * ratio);
    const lighting = light.getContext('2d');
    if (!lighting) return;
    const key = [w, h, width, height, radius, rim, depth, exponent].join('/');
    const cached = resting.get(key);
    if (cached) {
        lighting.putImageData(cached.highlights, 0, 0);
        return cached;
    }
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const map = ctx.createImageData(w, h);
    const highlights = lighting.createImageData(w, h);
    const pixels = map.data;
    const rgba = highlights.data;
    const r = Math.min(radius, width / 2, height / 2);
    const rays = new Float64Array(257 * 5);
    rimProfile(rim, depth).forEach(({offset, sin, cos, fresnel, scatter}, i) =>
        rays.set([offset, sin, cos, fresnel, scatter], 5 * i));
    const args = [w, h, width, height, r, rim, depth, exponent] as const;
    if (kernel) {
        const memory = kernel.memory.buffer;
        new Float64Array(memory, kernel.table.value, rays.length).set(rays);
        kernel.render(...args);
        pixels.set(new Uint8Array(memory, kernel.offsets.value, pixels.length));
        rgba.set(new Uint8Array(memory, kernel.lighting.value, rgba.length));
    } else {
        new Uint32Array(pixels.buffer).fill(0xff008080);
        rasterRim(pixels, rgba, rays, ...args);
    }
    lighting.putImageData(highlights, 0, 0);
    ctx.putImageData(map, 0, 0);
    const result = {highlights, map, url: canvas.toDataURL()};
    const size = rgba.byteLength + pixels.byteLength;
    if (size <= budget / 4) {
        while (bytes + size > budget) {
            const oldest = resting.keys().next().value!;
            const entry = resting.get(oldest)!;
            bytes -= entry.highlights.data.byteLength + entry.map.data.byteLength;
            resting.delete(oldest);
        }
        resting.set(key, result);
        bytes += size;
    }
    return result;
}

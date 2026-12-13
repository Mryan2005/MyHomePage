import {rasterRim} from './rim';

// One bounded scratch arena for both RGBA planes. The caller copies the
// result before the next render. No allocations inside the pixel loop.
const rays = new Float64Array(257 * 5);
export const table = rays.dataStart;

// renderRim limits the image to 1M samples before rounding both dimensions.
const capacity = 4 * (1_000_000 + 2 * 4096 + 1);
const pixels = new Uint8ClampedArray(capacity);
const highlights = new Uint8ClampedArray(capacity);
export const offsets = pixels.dataStart;
export const lighting = highlights.dataStart;

export function render(w: i32, h: i32, width: f64, height: f64, radius: f64,
                       rim: f64, depth: f64, exponent: f64): void {
    const size = w * h * 4;
    if (size > capacity) unreachable();
    memory.fill(highlights.dataStart, 0, size);
    for (let i = 0; i < size; i += 4) store<u32>(pixels.dataStart + i, 0xff008080);
    rasterRim(pixels, highlights, rays, w, h, width, height, radius, rim, depth, exponent);
}

// Shared by the WebAssembly compiler and the TypeScript fallback.
// The ray table contains 257 tuples of offset, sine, cosine, Fresnel and scatter.
function lobe(dot: number): number {
    const a2 = .12;
    const clamped = Math.max(0, dot);
    const weight = a2 / (1 + (a2 - 1) * clamped * clamped);
    return weight * weight;
}

export function rasterRim(pixels: Uint8ClampedArray, rgba: Uint8ClampedArray, rays: Float64Array,
                          w: i32, h: i32, width: number, height: number, r: number,
                          rim: number, depth: number, exponent: number): void {
    const side = Math.ceil(rim * w / width) as i32;
    for (let j = 0; j < h; j++) {
        const y = (j + .5) * height / h - height / 2;
        const dy = Math.abs(y) - height / 2 + r;
        for (let i = 0; i < w; i++) {
            if (i === side && side * 2 < w && dy < Math.min(0, r - rim)) i = w - side;
            const x = (i + .5) * width / w - width / 2;
            const dx = Math.abs(x) - width / 2 + r;
            const a = Math.max(dx, 0), b = Math.max(dy, 0);
            const curved = exponent !== 2 && a > 0 && b > 0;
            const arc = curved ? (a ** exponent + b ** exponent) ** (1 / exponent) : Math.sqrt(a * a + b * b);
            const distance = r - arc - Math.min(Math.max(dx, dy), 0);
            if (distance < 0 || distance >= rim) continue;
            const ax = Math.sign(x) * (curved ? (a / arc) ** (exponent - 1) : arc ? a / arc : dx >= dy ? 1 : 0);
            const ay = Math.sign(y) * (curved ? (b / arc) ** (exponent - 1) : arc ? b / arc : dy > dx ? 1 : 0);
            const norm = Math.sqrt(ax * ax + ay * ay) || 1;
            const nx = ax / norm, ny = ay / norm;
            const k = 5 * (Math.round(256 * distance / rim) as i32);
            const offset = rays[k] * 127 / depth;
            const p = (j * w + i) * 4;
            pixels[p] = Math.round(127.5 - nx * offset) as u32;
            pixels[p + 1] = Math.round(127.5 - ny * offset) as u32;
            pixels[p + 2] = 255;

            const sin = rays[k + 1], cos = rays[k + 2], fresnel = rays[k + 3], scatter = rays[k + 4];
            shade(rgba, p, sin, cos, fresnel, scatter, nx, ny);
        }
    }
}

// GGX environment lobes plus diffuse skylight.
export function shade(rgba: Uint8ClampedArray, p: i32, sin: number, cos: number,
                      fresnel: number, scatter: number, nx: number, ny: number): void {
    const facing = (-.6 * nx - .8 * ny) * sin;
    const key = lobe(.8 * facing + .6 * cos);
    const fill = lobe(-.96 * facing + .28 * cos);
    const diffuse = scatter * (.24 - .16 * ny * sin);
    const intensity = Math.min(1, .66 - .32 * ny * sin + .58 * key + .43 * fill);
    const alpha = Math.min(1, fresnel * (1.35 + 5 * key + 2 * fill) + diffuse) * sin;
    rgba[p] = Math.round(248 * intensity) as u32;
    rgba[p + 1] = Math.round(252 * intensity) as u32;
    rgba[p + 2] = Math.round(255 * intensity) as u32;
    rgba[p + 3] = Math.round(255 * alpha) as u32;
}

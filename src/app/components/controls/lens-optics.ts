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

// Two broad environment lights. GGX D normalized to its peak for a
// finite light source, plus a weak diffuse sky contribution.
function lobe(dot: number) {
    const a2 = .12;
    const weight = a2 / (1 + (a2 - 1) * Math.max(0, dot) ** 2);
    return weight * weight;
}

export function illumination(sample: ReturnType<typeof ray>, nx: number, ny: number) {
    const {sin, cos, fresnel, scatter} = sample;
    const facing = (-.6 * nx - .8 * ny) * sin;
    const key = lobe(.8 * facing + .6 * cos);
    const fill = lobe(-.96 * facing + .28 * cos);
    const diffuse = scatter * (.24 - .16 * ny * sin);
    const sky = .66 - .32 * ny * sin;
    const intensity = Math.min(1, sky + .58 * key + .43 * fill);
    return {intensity, alpha: Math.min(1, fresnel * (1.35 + 5 * key + 2 * fill) + diffuse) * sin};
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
const budget = 6 * 1024 * 1024;

export function renderRim(light: HTMLCanvasElement, width: number, height: number, radius: number,
                          rim: number, depth: number, exponent = 2) {
    const ratio = Math.min(2, Math.sqrt(1000000 / (width * height)), 4096 / Math.max(width, height));
    const w = light.width = Math.ceil(width * ratio);
    const h = light.height = Math.ceil(height * ratio);
    const lighting = light.getContext('2d');
    if (!lighting) return;
    const key = [width, height, radius, rim, depth, exponent].join('/');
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
    // RG encodes the sampling vector, with neutral displacement in the center.
    new Uint32Array(pixels.buffer).fill(0xff008080);
    const r = Math.min(radius, width / 2, height / 2);
    const profile = rimProfile(rim, depth);
    const side = Math.ceil(rim * w / width);

    for (let j = 0; j < h; j++) {
        const y = (j + .5) * height / h - height / 2;
        const dy = Math.abs(y) - height / 2 + r;
        for (let i = 0; i < w; i++) {
            if (i === side && side * 2 < w && dy < Math.min(0, r - rim)) i = w - side;
            const x = (i + .5) * width / w - width / 2;
            const dx = Math.abs(x) - width / 2 + r;
            const a = Math.max(dx, 0), b = Math.max(dy, 0);
            // CSS superellipse(k) has exponent 2^k. Its gradient sets the
            // light direction on the continuous corners of home and list cards.
            const curved = exponent !== 2 && a > 0 && b > 0;
            const arc = curved ? (a ** exponent + b ** exponent) ** (1 / exponent) : Math.hypot(a, b);
            const distance = r - arc - Math.min(Math.max(dx, dy), 0);
            if (distance < 0 || distance >= rim) continue;
            const ax = Math.sign(x) * (curved ? (a / arc) ** (exponent - 1) : arc ? a : Number(dx >= dy));
            const ay = Math.sign(y) * (curved ? (b / arc) ** (exponent - 1) : arc ? b : Number(dy > dx));
            const norm = Math.hypot(ax, ay) || 1;
            const nx = ax / norm, ny = ay / norm;
            const sample = profile[Math.round(256 * distance / rim)];
            const offset = sample.offset * 127 / depth;
            const p = (j * w + i) * 4;
            pixels[p] = 127.5 - nx * offset;
            pixels[p + 1] = 127.5 - ny * offset;
            // Blue masks the curved edge in WebGL. SVG uses only red and green.
            pixels[p + 2] = 255;
            const {intensity, alpha} = illumination(sample, nx, ny);
            rgba[p] = 248 * intensity;
            rgba[p + 1] = 252 * intensity;
            rgba[p + 2] = 255 * intensity;
            rgba[p + 3] = 255 * alpha;
        }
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

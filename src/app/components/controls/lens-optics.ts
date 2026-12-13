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

// Cache only geometry, never a sample of the page. Keep at most 3 MiB
// of decoded lighting for repeated rows and buttons.
const resting = new Map<string, {highlights: ImageData; url: string}>();
let bytes = 0;
const budget = 3 * 1024 * 1024;

export function renderRim(light: HTMLCanvasElement, width: number, height: number, radius: number,
                          rim: number, depth: number, strain = 0, exponent = 2) {
    const canvas = document.createElement('canvas');
    const ratio = Math.min(2, Math.sqrt(1000000 / (width * height)), 4096 / Math.max(width, height));
    const w = canvas.width = light.width = Math.ceil(width * ratio);
    const h = canvas.height = light.height = Math.ceil(height * ratio);
    const ctx = canvas.getContext('2d');
    const lighting = light.getContext('2d');
    if (!ctx || !lighting) return;
    const key = [width, height, radius, rim, depth, exponent].join('/');
    const cached = !strain && resting.get(key);
    if (cached) {
        lighting.putImageData(cached.highlights, 0, 0);
        return cached.url;
    }
    const map = ctx.createImageData(w, h);
    const highlights = lighting.createImageData(w, h);
    const pixels = map.data;
    const rgba = highlights.data;
    // RG encodes the sampling vector. B is the fraction of scattered light.
    new Uint32Array(pixels.buffer).fill(0xff008080);
    const r = Math.min(radius, width / 2, height / 2);
    const profile = Array.from({length: 257}, (_, i) => ray(rim * i / 256, rim, depth));
    const side = Math.ceil(Math.max(r, rim) * w / width);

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
            // Inverse-transpose normal of the stretched footprint.
            const gx = curved ? (a / arc) ** (exponent - 1) : Number(dx >= dy);
            const gy = curved ? (b / arc) ** (exponent - 1) : Number(dy > dx);
            const ax = Math.sign(x) * (exponent === 2 && arc ? a / arc : gx) / (1 + strain);
            const ay = Math.sign(y) * (exponent === 2 && arc ? b / arc : gy) * (1 + strain);
            const norm = Math.hypot(ax, ay) || 1;
            const nx = ax / norm, ny = ay / norm;
            const sample = profile[Math.round(256 * distance / rim)];
            const offset = sample.offset * 127 / depth;
            const p = (j * w + i) * 4;
            pixels[p] = 127.5 - nx * offset;
            pixels[p + 1] = 127.5 - ny * offset;
            pixels[p + 2] = 255 * sample.scatter;
            const {intensity, alpha} = illumination(sample, nx, ny);
            rgba[p] = 248 * intensity;
            rgba[p + 1] = 252 * intensity;
            rgba[p + 2] = 255 * intensity;
            rgba[p + 3] = 255 * alpha;
        }
    }
    lighting.putImageData(highlights, 0, 0);
    ctx.putImageData(map, 0, 0);
    const url = canvas.toDataURL();
    if (!strain && rgba.byteLength <= budget / 4) {
        while (bytes + rgba.byteLength > budget) {
            const oldest = resting.keys().next().value!;
            bytes -= resting.get(oldest)!.highlights.data.byteLength;
            resting.delete(oldest);
        }
        resting.set(key, {highlights, url});
        bytes += rgba.byteLength;
    }
    return url;
}

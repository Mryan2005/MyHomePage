// Water droplet dimensions in CSS pixels.
export const bezel = 6;
export const thickness = 9;
export const ior = 1.333;

// Trace a ray through the curved rim into the backdrop. The slope of a
// quarter ellipse flattens towards the center, as does the displacement.
export function refraction(distance: number, rim: number, depth: number, index: number) {
    if (distance <= 0 || distance >= rim) return 0;
    const u = 1 - distance / rim;
    const height = Math.sqrt(1 - u * u);
    const incident = Math.atan2(depth * u, rim * height);
    const transmitted = Math.asin(Math.sin(incident) / index);
    return depth * height * Math.tan(incident - transmitted) * u;
}

export function displacementMap(width: number, height: number, radius: number, rim: number, depth: number, index: number) {
    const canvas = document.createElement('canvas');
    // Limit raster work on large displays. The SVG scales offsets in CSS pixels.
    const ratio = Math.min(2, Math.sqrt(800000 / (width * height)), 4096 / Math.max(width, height));
    const w = canvas.width = Math.ceil(width * ratio);
    const h = canvas.height = Math.ceil(height * ratio);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const map = ctx.createImageData(w, h);
    const pixels = map.data;
    new Uint32Array(pixels.buffer).fill(0xff808080);
    const r = Math.min(radius, width / 2, height / 2);

    // Distance and inward normal of a rounded rectangle. Skip the flat
    // interior instead of evaluating Snell's law for every screen pixel.
    for (let j = 0; j < h; j++) {
        const y = (j + .5) * height / h - height / 2;
        const dy = Math.abs(y) - height / 2 + r;
        for (let i = 0; i < w; i++) {
            const x = (i + .5) * width / w - width / 2;
            const dx = Math.abs(x) - width / 2 + r;
            if (Math.max(dx, dy) < Math.min(0, r - rim)) {
                if (x < 0) i = w - i - 2;
                continue;
            }
            const arc = Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
            const distance = r - arc - Math.min(Math.max(dx, dy), 0);
            const offset = refraction(distance, rim, depth, index) * 127 / depth;
            const nx = arc ? Math.max(dx, 0) / arc : Number(dx >= dy);
            const ny = arc ? Math.max(dy, 0) / arc : Number(dy > dx);
            const p = (j * w + i) * 4;
            pixels[p] = 127.5 - Math.sign(x) * nx * offset;
            pixels[p + 1] = 127.5 - Math.sign(y) * ny * offset;
        }
    }
    ctx.putImageData(map, 0, 0);
    return canvas.toDataURL();
}

function rimReflectance(distance: number) {
    const u = 1 - distance / bezel;
    const slope = thickness / bezel * u / Math.sqrt(1 - u * u);
    const cosI = 1 / Math.hypot(1, slope);
    const cosT = Math.sqrt(1 - (1 - cosI * cosI) / (ior * ior));
    const rs = (cosI - ior * cosT) / (cosI + ior * cosT);
    const rp = (ior * cosI - cosT) / (ior * cosI + cosT);
    return (rs * rs + rp * rp) / 2;
}

// Each nested inset includes the wider bands underneath it. Account for
// their alpha when approximating a white environment reflection.
export const dropletReflection = Array.from({length: bezel}, (_, index) => {
    const outer = rimReflectance(index + .5);
    const inner = index + 1 < bezel ? rimReflectance(index + 1.5) : 0;
    const alpha = (outer - inner) / (1 - inner);
    return `inset 0 0 0 ${index + 1}px rgb(255 255 255 / ${alpha})`;
}).join(', ');

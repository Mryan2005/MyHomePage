const BEND_PEAK = 0.24;
const MAX_CHANNEL_OFFSET = 101;

export function limitRefractionScale(scale: number, bevel: number): number {
    // Smoothstep's steepest slope is 1.5. Leave room for the sample positions
    // to keep moving inward while the offset decreases, avoiding a folded image.
    const maxOffset = (0.85 * (1 - BEND_PEAK) * bevel) / 1.5;
    return Math.min(scale, (255 * maxOffset) / MAX_CHANNEL_OFFSET);
}

function smoothstep(progress: number): number {
    const t = Math.min(1, Math.max(0, progress));
    return t * t * (3 - 2 * t);
}

/**
 * Model the bevel as the curved rim of a drop. The displacement map stores
 * inward offsets in red and green and the transmission weight in blue.
 */
export function createEdgeOptics(
    document: Document,
    width: number,
    height: number,
    radius: number,
    bevel: number,
): {displacement: string; reflection: string} | undefined {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) return;

    // Keep narrow edges resolved on tall, scrollable cards as well.
    canvas.width = Math.min(1200, Math.ceil(width * 1.5));
    canvas.height = Math.min(1200, Math.ceil(height * 1.5));
    const displacement = context.createImageData(canvas.width, canvas.height);
    const reflection = context.createImageData(canvas.width, canvas.height);
    const halfWidth = width / 2;
    const halfHeight = height / 2;
    const corner = Math.max(0, Math.min(radius, halfWidth, halfHeight));
    const stepX = width / canvas.width;
    const stepY = height / canvas.height;

    for (let y = 0; y < canvas.height; y++) {
        const vertical = (y + 0.5) * stepY - halfHeight;
        const distanceY = Math.abs(vertical) - halfHeight + corner;
        const outerY = Math.max(distanceY, 0);

        for (let x = 0; x < canvas.width; x++) {
            const pixel = (y * canvas.width + x) * 4;
            displacement.data[pixel] = 128;
            displacement.data[pixel + 1] = 128;
            displacement.data[pixel + 3] = 255;

            const horizontal = (x + 0.5) * stepX - halfWidth;
            const distanceX = Math.abs(horizontal) - halfWidth + corner;
            const outerX = Math.max(distanceX, 0);
            const diagonal = Math.hypot(outerX, outerY);
            const depth = corner - diagonal - Math.min(Math.max(distanceX, distanceY), 0);
            if (depth < 0 || depth >= bevel) continue;

            const normalX = Math.sign(horizontal) *
                (diagonal > 0 ? outerX / diagonal : Number(distanceX >= distanceY));
            const normalY = Math.sign(vertical) *
                (diagonal > 0 ? outerY / diagonal : Number(distanceY > distanceX));
            const t = depth / bevel;
            const bend = MAX_CHANNEL_OFFSET * (t < BEND_PEAK
                ? smoothstep(t / BEND_PEAK)
                : 1 - smoothstep((t - BEND_PEAK) / (1 - BEND_PEAK)));
            const transmission = smoothstep(t / 0.24) * (1 - smoothstep((t - 0.48) / 0.52));
            displacement.data[pixel] -= Math.round(bend * normalX);
            displacement.data[pixel + 1] -= Math.round(bend * normalY);
            displacement.data[pixel + 2] = Math.round(255 * transmission);

            // A narrow glint follows the curvature. A weaker reflection lights the opposite edge.
            const keyLight = Math.max(0, -0.4 * normalX - 0.916 * normalY);
            const reflectedLight = Math.max(0, 0.65 * normalX + 0.76 * normalY);
            const glint = (0.81 * keyLight ** 4 + 0.54 * reflectedLight ** 5) * Math.exp(-depth / 1.35);
            const sheen = (0.035 + 0.09 * keyLight + 0.035 * reflectedLight) *
                Math.exp(-depth / (bevel * 0.24));
            const highlight = (glint + sheen) * (1 - smoothstep(t));

            reflection.data[pixel] = 255;
            reflection.data[pixel + 1] = 255;
            reflection.data[pixel + 2] = 255;
            reflection.data[pixel + 3] = Math.round(255 * highlight);
        }
    }

    context.putImageData(displacement, 0, 0);
    const displacementUrl = canvas.toDataURL();
    context.putImageData(reflection, 0, 0);
    return {displacement: displacementUrl, reflection: canvas.toDataURL()};
}

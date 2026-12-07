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

    const resolution = Math.min(1.5, 1200 / Math.max(width, height));
    canvas.width = Math.max(1, Math.ceil(width * resolution));
    canvas.height = Math.max(1, Math.ceil(height * resolution));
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
            const bend = 101 * (1 - t) ** 1.45;
            const transmission = (1 - t) ** 2 * (1 + 2 * t);
            displacement.data[pixel] -= Math.round(bend * normalX);
            displacement.data[pixel + 1] -= Math.round(bend * normalY);
            displacement.data[pixel + 2] = Math.round(255 * transmission);

            // A narrow glint follows the curvature. A weaker reflection lights the opposite edge.
            const keyLight = Math.max(0, -0.4 * normalX - 0.916 * normalY);
            const reflectedLight = Math.max(0, 0.65 * normalX + 0.76 * normalY);
            const glint = (0.81 * keyLight ** 4 + 0.54 * reflectedLight ** 5) * Math.exp(-depth / 1.35);
            const sheen = (0.035 + 0.09 * keyLight + 0.035 * reflectedLight) *
                Math.exp(-depth / (bevel * 0.24));
            const highlight = (glint + sheen) * transmission;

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

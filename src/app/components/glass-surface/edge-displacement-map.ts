/**
 * Maps each pixel on the rounded bevel to an inward sample of the wallpaper.
 * The red and green channels encode the horizontal and vertical offsets.
 */
export function createEdgeDisplacementMap(
    document: Document,
    width: number,
    height: number,
    radius: number,
    bevel: number,
): string | undefined {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) return;

    const resolution = Math.min(1, 1200 / Math.max(width, height));
    canvas.width = Math.max(1, Math.ceil(width * resolution));
    canvas.height = Math.max(1, Math.ceil(height * resolution));
    const image = context.createImageData(canvas.width, canvas.height);
    const pixels = image.data;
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
            const horizontal = (x + 0.5) * stepX - halfWidth;
            const distanceX = Math.abs(horizontal) - halfWidth + corner;
            const outerX = Math.max(distanceX, 0);
            const diagonal = Math.hypot(outerX, outerY);
            const depth = corner - diagonal - Math.min(Math.max(distanceX, distanceY), 0);
            const pixel = (y * canvas.width + x) * 4;

            pixels[pixel] = 128;
            pixels[pixel + 1] = 128;
            pixels[pixel + 3] = 255;

            if (depth < 0 || depth >= bevel) continue;

            const amount = 105 * (1 - depth / bevel) ** 2;
            const normalX = diagonal > 0 ? outerX / diagonal : Number(distanceX >= distanceY);
            const normalY = diagonal > 0 ? outerY / diagonal : Number(distanceY > distanceX);
            pixels[pixel] -= Math.round(amount * Math.sign(horizontal) * normalX);
            pixels[pixel + 1] -= Math.round(amount * Math.sign(vertical) * normalY);
        }
    }

    context.putImageData(image, 0, 0);
    return canvas.toDataURL();
}

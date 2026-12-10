// Smooth air/glass interface. The library evaluates Snell's law against the
// local normal of the curved rim. Keep its physical displacement at unit scale.
// See Walter et al., section 4 (https://www.cs.cornell.edu/~srm/publications/EGSR07-btdf.pdf).
export const clearOptics = {
    ior: 1.5,
    profile: 'squircle',
    refraction: 1,
    blur: 0,
    saturation: 1,
    dispersion: 0,
    tint: 'transparent',
    lightAngle: -50,
    specular: 0.32,
    radius: 'auto',
} as const;

// The droplet uses a quarter ellipse across its rim. Match the reflection
// samples to the same surface slope used by the library's Snell displacement.
const bezel = 6;
const thickness = 9;
const ior = 1.333;
export const dropletOptics = {...clearOptics, profile: 'circle', bezel, thickness, ior} as const;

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

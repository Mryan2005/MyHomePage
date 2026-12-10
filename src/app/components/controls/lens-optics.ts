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

import {useEffect, useLayoutEffect, useState} from 'react';

export const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
export const prefersReducedMotion = () =>
    typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// Rayleigh–Lamb mode l=2. Effective radius maps CSS size to millimetres;
// contact losses dominate the small bulk viscosity of water on this UI.
export function capillaryMode(shortSide: number) {
    const radius = .006 + Math.min(120, shortSide) * .000025;
    const omega2 = 8 * .072 / (998 * radius ** 3);
    const decay = 5 * 1e-6 / radius ** 2 + .59 * Math.sqrt(omega2);
    return {decay, frequency: Math.sqrt(omega2 - decay ** 2)};
}

export type Mode = ReturnType<typeof capillaryMode>;
export function advance(value: number, velocity: number, target: number, mode: Mode, seconds: number) {
    const {decay, frequency} = mode;
    const a = value - target;
    const b = (velocity + decay * a) / frequency;
    const cos = Math.cos(frequency * seconds);
    const sin = Math.sin(frequency * seconds);
    const envelope = Math.exp(-decay * seconds);
    const offset = envelope * (a * cos + b * sin);
    return {
        value: target + offset,
        velocity: frequency * envelope * (b * cos - a * sin) - decay * offset,
    };
}

// Sample the same step response for compositor-driven motion and snapping.
export function capillaryEase(shortSide: number) {
    const mode = capillaryMode(shortSide);
    const duration = 6 / mode.decay;
    const samples = Array.from({length: 40}, (_, i) =>
        advance(0, 0, 1, mode, duration * i / 40).value.toFixed(4));
    return {duration, easing: 'linear(' + samples.join(',') + ',1)'};
}

export const exitMs = 190;

// Keep the closing surface alive while native display/overlay transitions run.
export function useRetained<T>(current: T | null) {
    const [last, setLast] = useState(current);
    useEffect(() => {
        if (current !== null || prefersReducedMotion()) {
            setLast(current);
            return;
        }
        const timer = window.setTimeout(() => setLast(null), exitMs + 32);
        return () => window.clearTimeout(timer);
    }, [current]);
    return current ?? last;
}

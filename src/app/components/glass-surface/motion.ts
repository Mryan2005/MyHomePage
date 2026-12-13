import {advance, capillaryEase, capillaryMode, prefersReducedMotion} from '../controls/glass-spring';
import {cancelMotion, scheduleMotion} from './frame';

// Animate the optical footprint, never the pointer hit target. For the thumb
// and navigation lens the pointer belongs to the enclosing track.
export function attachPressure(node: HTMLElement, paint: (strain: number) => void, native = true) {
    const host = node.parentElement!;
    const track = host.matches('.nav-drop, .image-thumb, .segment-lens, .reading-glass-layer')
        ? host.parentElement! : host;
    const shortSide = Math.min(node.offsetWidth, node.offsetHeight);
    const mode = capillaryMode(shortSide);
    const compliance = Math.min(1, 96 / Math.max(node.offsetWidth, node.offsetHeight));
    let state = {value: 0, velocity: 0};
    let pressure = 0;
    let drag = 0;
    let dx = 0;
    let dy = 0;
    let moving = false;
    let last = 0;
    let pointer: number | undefined;
    let capture: AbortController | undefined;
    const moveOnHover = host.matches('.nav-drop');

    let interrupt: (() => void) | undefined;

    // A free spring has a closed-form trajectory. Hand both transforms to the
    // browser once instead of changing the SVG filter on every settling frame.
    function settle() {
        const initial = state;
        const target = pressure;
        const duration = 7 / mode.decay;
        const sample = (t: number) => advance(initial.value, initial.velocity, target, mode, t);
        const scales: string[] = [];
        const light: number[] = [];
        for (let i = 0; i <= 40; i++) {
            const stretch = 1 + compliance * (i === 40 ? target : sample(duration * i / 40).value);
            scales.push(stretch + ' ' + 1 / stretch);
            light.push(Math.min(1, 1 / stretch));
        }
        const reflection = node.querySelector('canvas:not(.glass-backdrop)');
        const motion = node.animate({scale: scales}, duration * 1000);
        const glow = reflection?.animate({opacity: light}, duration * 1000);
        node.style.scale = target ? scales[40] : '';
        paint(target * compliance);
        moving = false;
        motion.onfinish = () => {
            state = {value: target, velocity: 0};
            interrupt = undefined;
        };
        interrupt = () => {
            state = sample(Number(motion.currentTime ?? 0) / 1000);
            motion.onfinish = null;
            motion.cancel();
            glow?.cancel();
            interrupt = undefined;
        };
    }

    function tick(now: number) {
        const dt = Math.max(0, Math.min(.1, (now - last) / 1000));
        last = now;
        // Integrate all pointer samples for this frame, normalized to 60 Hz.
        if (native && !dx && !dy && Math.abs(drag) < .003 && typeof node.animate === 'function') {
            drag = 0;
            return settle();
        }
        if (dx || dy) {
            const speed = 1 / (60 * Math.max(dt, 1 / 240));
            drag = Math.min(.115, Math.abs(dx) * speed * .005) - Math.min(.075, Math.abs(dy) * speed * .004);
            dx = dy = 0;
        }
        state = advance(state.value, state.velocity, pressure + drag, mode, dt);
        drag *= Math.exp(-mode.decay * dt);
        const settled = Math.abs(state.velocity) < .015 && Math.abs(state.value - pressure) < .001 && Math.abs(drag) < .001;
        if (settled) state = {value: pressure, velocity: 0};
        const strain = compliance * state.value;
        const stretch = 1 + strain;
        node.style.scale = state.value ? stretch + ' ' + 1 / stretch : '';
        paint(strain);
        moving = !settled;
        if (moving) scheduleMotion(tick);
    }
    function start() {
        if (moving) return;
        interrupt?.();
        if (prefersReducedMotion()) {
            node.style.scale = '';
            paint(0);
            state = {value: 0, velocity: 0};
            return;
        }
        const now = document.timeline?.currentTime;
        last = typeof now === 'number' ? now : performance.now();
        moving = true;
        scheduleMotion(tick);
    }
    function press(event: PointerEvent) {
        if (!event.isPrimary || event.button !== 0) return;
        pointer = event.pointerId;
        capture?.abort();
        capture = new AbortController();
        const {signal} = capture;
        window.addEventListener('pointerup', release, {signal});
        window.addEventListener('pointercancel', release, {signal});
        window.addEventListener('blur', () => release(), {signal});
        pressure = .06 + .055 * event.pressure;
        start();
    }
    function move(event: PointerEvent) {
        if (!moveOnHover && event.pointerId !== pointer) return;
        if (!event.movementX && !event.movementY) return;
        start();
        if (!moving) return;
        dx += event.movementX;
        dy += event.movementY;
    }
    function release(event?: PointerEvent) {
        if (event && event.pointerId !== pointer) return;
        capture?.abort();
        pointer = undefined;
        pressure = drag = dx = dy = 0;
        start();
    }
    const controller = new AbortController();
    const {signal} = controller;
    track.addEventListener('pointerdown', press, {signal});
    track.addEventListener('pointermove', move, {signal});
    return () => {
        capture?.abort();
        cancelMotion(tick);
        interrupt?.();
        controller.abort();
    };
}

// Return motion shares the physical response with the visible rim.
export function setResponse(host: HTMLElement, shortSide: number) {
    const {duration, easing} = capillaryEase(shortSide);
    host.style.setProperty('--capillary-ease', easing);
    host.style.setProperty('--capillary-time', duration + 's');
}

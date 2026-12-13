import {advance, capillaryEase, capillaryMode, prefersReducedMotion} from '../controls/glass-spring';
import {cancelMotion, scheduleMotion} from './frame';

// Animate the optical footprint, never the pointer hit target. For the thumb
// and navigation lens the pointer belongs to the enclosing track.
export function attachPressure(node: HTMLElement, paint: (strain: number) => void) {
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

    function tick(now: number) {
        const dt = Math.max(0, Math.min(.1, (now - last) / 1000));
        last = now;
        // Integrate all pointer samples for this frame, normalized to 60 Hz.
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
        if (moving || prefersReducedMotion()) return;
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
        controller.abort();
    };
}

// Return motion shares the physical response with the visible rim.
export function setResponse(host: HTMLElement, shortSide: number) {
    const {duration, easing} = capillaryEase(shortSide);
    host.style.setProperty('--capillary-ease', easing);
    host.style.setProperty('--capillary-time', duration + 's');
}

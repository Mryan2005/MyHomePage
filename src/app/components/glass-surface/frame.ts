// Apply all pressure transforms before reading geometry and compositing their rims.
const motions = new Set<FrameRequestCallback>();
const paints = new Set<FrameRequestCallback>();
let pending = false;

function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(time => {
        const current = Array.from(motions);
        motions.clear();
        for (const tick of current) tick(time);
        pending = false;
        const render = Array.from(paints);
        paints.clear();
        for (const draw of render) draw(time);
        if (motions.size) schedule();
    });
}

export function scheduleMotion(tick: FrameRequestCallback) {
    motions.add(tick);
    schedule();
}

export function cancelMotion(tick: FrameRequestCallback) {
    motions.delete(tick);
}

export function schedulePaint(draw: FrameRequestCallback) {
    paints.add(draw);
    schedule();
}

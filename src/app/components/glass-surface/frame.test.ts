import {afterEach, expect, it, vi} from 'vitest';
import {cancelMotion, scheduleMotion, schedulePaint} from './frame';
import {registerBackdrop, setWallpaperTexture} from './backdrop';

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

function mockFrames() {
    const request = vi.fn((_callback: FrameRequestCallback) => 1);
    vi.stubGlobal('requestAnimationFrame', request);
    return request;
}

it('paints once after all motion updates in the same frame and stops when settled', () => {
    const request = mockFrames();
    const changes: string[] = [];
    const paint = () => changes.push('paint');
    const release = () => {
        changes.push('release');
        schedulePaint(paint);
    };
    schedulePaint(paint);
    scheduleMotion(() => {
        changes.push('press');
        scheduleMotion(release);
        schedulePaint(paint);
    });
    const detached = vi.fn();
    scheduleMotion(detached);
    cancelMotion(detached);
    scheduleMotion(() => changes.push('drag'));
    expect(request).toHaveBeenCalledTimes(1);
    request.mock.calls[0][0](16);
    expect(changes).toEqual(['press', 'drag', 'paint']);
    request.mock.calls[1][0](32);
    expect(changes).toEqual(['press', 'drag', 'paint', 'release', 'paint']);
    expect(request).toHaveBeenCalledTimes(2);
    expect(detached).not.toHaveBeenCalled();
});

it('keeps the SVG backdrop when WebGL 2 is unavailable', () => {
    const request = mockFrames();
    const context = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const panel = document.createElement('section');
    panel.className = 'glass-panel';
    const node = document.createElement('span');
    node.style.backdropFilter = 'url(#rim)';
    panel.append(node);
    document.body.append(panel);
    const fading = registerBackdrop(document.createElement('span'), {} as ImageData, 4, 9, true);
    const surface = registerBackdrop(node, {} as ImageData, 5, 12);
    setWallpaperTexture(new Image());
    try {
        request.mock.calls[0][0](16);
        expect(context).toHaveBeenCalledWith('webgl2', expect.anything());
        expect(node.hasAttribute('data-gpu')).toBe(false);
        expect(node.style.backdropFilter).toBe('url(#rim)');
        expect(panel.querySelector('canvas')).toBeNull();
    } finally {
        fading.remove();
        panel.remove();
        surface.remove();
        setWallpaperTexture();
    }
});

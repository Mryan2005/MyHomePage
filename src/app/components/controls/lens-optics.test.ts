// @vitest-environment node
import {readFileSync} from 'node:fs';
import {expect, it} from 'vitest';
import {rasterRim} from '../../../../assembly/rim';
import {rimProfile} from './lens-optics';

it('computes matching optical maps in WebAssembly and JS while reusing the scratch memory', async () => {
    const wasm = readFileSync('assembly/rim.wasm');
    const {instance} = await WebAssembly.instantiate(wasm, {env: {abort: () => { throw new Error('abort'); }}});
    const {memory, render, table, offsets, lighting} = instance.exports;
    const buffer = (memory as WebAssembly.Memory).buffer;
    const rays = new Float64Array(buffer, (table as WebAssembly.Global).value, 257 * 5);
    rimProfile(5, 12).forEach(({offset, sin, cos, fresnel, scatter}, i) =>
        rays.set([offset, sin, cos, fresnel, scatter], i * 5));
    for (const [width, height, radius, exponent] of [[350, 80, 25, 2], [61, 36, 18, 2], [163, 74, 20, 2 ** 1.4]]) {
        const size = width * height * 4;
        const pixels = new Uint8ClampedArray(size);
        new Uint32Array(pixels.buffer).fill(0xff008080);
        const rgba = new Uint8ClampedArray(size);
        const args = [width, height, width, height, radius, 5, 12, exponent] as const;
        rasterRim(pixels, rgba, rays, ...args);
        (render as CallableFunction)(...args);
        for (const [plane, expected] of [[offsets, pixels], [lighting, rgba]] as const) {
            const actual = new Uint8Array(buffer, (plane as WebAssembly.Global).value, size);
            expect(actual.every((byte, i) => Math.abs(byte - expected[i]) <= 1)).toBe(true);
        }
    }
});

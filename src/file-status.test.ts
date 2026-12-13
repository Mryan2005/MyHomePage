// @vitest-environment node
import {afterEach, expect, it, vi} from 'vitest';
import {fileStatus} from './file-status';

vi.mock('./app/data/files', () => ({
    fileslist: {cloud: {docs: {
        first: {url: 'https://example.org/shared#one'},
        second: {url: 'https://example.org/shared#two'},
        private: {url: 'https://example.org/private', isPrivate: true},
        removed: {url: 'https://example.org/removed'},
        restricted: {url: 'https://example.org/restricted'},
        redirect: {url: 'https://example.org/redirect'},
        timeout: {url: 'https://example.org/timeout'},
    }}},
}));

afterEach(() => vi.unstubAllGlobals());

it('checks only catalog links, shares requests and distinguishes missing links from uncertain responses', async () => {
    const check = vi.fn(async (url: string, options: RequestInit) => {
        if (url.endsWith('/timeout')) throw new Error('timeout');
        if (url.endsWith('/redirect')) return Response.redirect('https://example.org/login');
        if (url.endsWith('/restricted')) return new Response(null, {status: 403});
        if (url.endsWith('/removed')) return new Response(null, {status: 404});
        return new Response(null, {status: options.method === 'HEAD' ? 405 : 206});
    });
    vi.stubGlobal('fetch', check);
    const result = fileStatus();
    expect(fileStatus()).toBe(result);
    expect(await result).toEqual({
        'https://example.org/shared': true,
        'https://example.org/removed': false,
        'https://example.org/restricted': null,
        'https://example.org/redirect': null,
        'https://example.org/timeout': null,
    });
    expect(check).toHaveBeenCalledTimes(6);
    for (const [, options] of check.mock.calls) {
        expect(options).toMatchObject({credentials: 'omit', redirect: 'manual'});
    }
});

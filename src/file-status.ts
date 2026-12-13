import {fileslist} from './app/data/files';

// Only the built-in public catalog is eligible. No URL comes from the request.
const urls = [...new Set(Object.values(fileslist)
    .flatMap(group => Object.values(group))
    .flatMap(directory => Object.values(directory))
    .filter(file => !file.isPrivate && file.url.startsWith('https://'))
    .map(file => file.url.split('#')[0]))];

export type FileStatus = Record<string, boolean | null>;

async function checkLink(url: string, signal: AbortSignal) {
    const options = {signal, redirect: 'manual', credentials: 'omit'} as const;
    try {
        let response = await fetch(url, {...options, method: 'HEAD'});
        if (response.status === 405 || response.status === 501) {
            response = await fetch(url, {...options, headers: {Range: 'bytes=0-0'}});
            await response.body?.cancel();
        }
        if (response.ok) return true;
        // Redirects may lead to sign-in pages. Never follow an arbitrary Location.
        return response.status === 404 || response.status === 410 ? false : null;
    } catch {
        return null;
    }
}

async function checkCatalog(): Promise<FileStatus> {
    const status: FileStatus = {};
    const queue = [...urls];
    async function worker() {
        while (queue.length) {
            const url = queue.shift()!;
            status[url] = await checkLink(url, AbortSignal.timeout(2000));
        }
    }
    await Promise.all(Array.from({length: 4}, worker));
    return status;
}

export const cachePolicy = 'public, max-age=60, s-maxage=60';
let cached: {expires: number; result: Promise<FileStatus>} | undefined;

export function fileStatus() {
    if (!cached || cached.expires < Date.now()) {
        cached = {expires: Date.now() + 60000, result: checkCatalog()};
    }
    return cached.result;
}

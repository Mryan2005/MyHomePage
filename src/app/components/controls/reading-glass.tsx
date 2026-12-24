import {useCallback, useEffect, useLayoutEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import {capillaryEase, exitMs} from './glass-spring';
import {GlassSurface} from '../glass-surface/glass-surface';
import {setWallpaperTexture} from '../glass-surface/backdrop';

const blocks = [
    '.profile-heading', '.intro-text', '.issue-row', '.body-text', '.detail-header',
    '.wanderlist-header hgroup', '.destination-card', '.about-modal-body', '.footbar a',
    '.legend-item', '.panel-header', '.rheostat-header', '.task-description',
].join(',');

// A single foreground also covers the home article's lists and inline links.
const readingText = `:is(.profile-content-panel, ${blocks})`;
const opening = capillaryEase(80);
const closing = capillaryEase(32);
const readingStyles = `:root {
    --opening: ${opening.duration}s ${opening.easing};
    --closing: ${exitMs}ms ${closing.easing};
    --exit-time: ${exitMs}ms;
}
#root :is(${readingText}, ${readingText} *):not(#topbar *, .reading-glass-layer, .reading-glass-layer *, .body-text [data-preview-container] *) {
    color: var(--reading-ink, inherit) !important;
}`;

function wallpaper() {
    const url = getComputedStyle(document.body).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
    if (!url || new URL(url, location.href).origin !== location.origin) return;
    const image = new Image();
    image.src = url;
    return image;
}

// Measure the visible center/cover wallpaper once for all reading surfaces.
function readingColor(image?: HTMLImageElement) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 5;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 'inherit';
    ctx.fillStyle = getComputedStyle(document.body).backgroundColor;
    ctx.fillRect(0, 0, 5, 5);
    if (image?.naturalWidth) {
        const scale = Math.max(innerWidth / image.naturalWidth, innerHeight / image.naturalHeight);
        const width = innerWidth / scale;
        const height = innerHeight / scale;
        ctx.drawImage(image, (image.naturalWidth - width) / 2, (image.naturalHeight - height) / 2,
            width, height, 0, 0, 5, 5);
    }
    const pixels = ctx.getImageData(0, 0, 5, 5).data;
    const linear = (byte: number) => {
        const v = byte / 255;
        return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
    };
    let luminance = 0;
    for (let i = 0; i < pixels.length; i += 4)
        luminance += .2126 * linear(pixels[i]) + .7152 * linear(pixels[i + 1]) + .0722 * linear(pixels[i + 2]);
    luminance /= pixels.length / 4;
    return (luminance + .05) / .05 >= 1.05 / (luminance + .05) ? 'black' : 'white';
}

export function ReadingGlass() {
    const [layers, setLayers] = useState<{block: HTMLElement; id: number}[]>([]);
    const [active, setActive] = useState<HTMLElement | null>(null);
    const remove = useCallback((block: HTMLElement) => {
        setLayers(current => current.filter(layer => layer.block !== block));
    }, []);
    useEffect(() => {
        let image: HTMLImageElement | undefined;
        const root = document.getElementById('root');
        const update = () => {
            const style = getComputedStyle(document.body);
            const fixedCover = style.backgroundAttachment === 'fixed' && style.backgroundSize === 'cover'
                && style.backgroundPosition === '50% 50%' && style.backgroundRepeat === 'no-repeat';
            setWallpaperTexture(fixedCover && image?.naturalWidth ? image : undefined);
            // Keep the snow scene white regardless of how much sky the viewport crops.
            const whiteInk = !!image && new URL(image.src).pathname === '/assets/images/bg3.jpg';
            document.body.toggleAttribute('data-white-ink', whiteInk);
            root?.style.setProperty('--reading-ink', whiteInk ? 'white' : readingColor(image));
        };
        const loadWallpaper = () => {
            image?.removeEventListener('load', update);
            image = wallpaper();
            image?.addEventListener('load', update);
            update();
        };
        loadWallpaper();
        const observer = new MutationObserver(loadWallpaper);
        observer.observe(document.documentElement, {attributes: true, attributeFilter: ['style', 'class']});
        observer.observe(document.body, {attributes: true, attributeFilter: ['style', 'class']});
        window.addEventListener('resize', update);
        return () => {
            observer.disconnect();
            setWallpaperTexture();
            image?.removeEventListener('load', update);
            window.removeEventListener('resize', update);
            document.body.removeAttribute('data-white-ink');
            root?.style.removeProperty('--reading-ink');
        };
    }, []);
    useEffect(() => {
        let nextId = 0;
        const track = (event: PointerEvent) => {
            const node = event.type === 'pointerout' ? event.relatedTarget : event.target;
            const block = event.pointerType === 'mouse' && node instanceof Element && node.closest('#root') &&
                !node.closest('#topbar') ? node.closest<HTMLElement>(blocks) : null;
            // Controls with a permanent optical pass must not get a second rim.
            if (block?.matches('.detail-panel .body-text') || block?.querySelector(':scope > .glass-surface')) {
                setActive(null);
                return;
            }
            setActive(block);
            if (block) {
                const id = ++nextId;
                setLayers(current => current.some(layer => layer.block === block) ? current : [...current, {block, id}]);
            }
        };
        const clear = () => setActive(null);
        document.addEventListener('pointerover', track);
        document.addEventListener('pointerout', track);
        window.addEventListener('blur', clear);
        return () => {
            document.removeEventListener('pointerover', track);
            document.removeEventListener('pointerout', track);
            window.removeEventListener('blur', clear);
        };
    }, []);
    return <><style>{readingStyles}</style>{layers.map(({id, block}) =>
        createPortal(<ReadingLayer block={block} active={active === block} remove={remove} />, block, String(id))
    )}</>;
}

function ReadingLayer({block, active, remove}: {
    block: HTMLElement;
    active: boolean;
    remove: (block: HTMLElement) => void;
}) {
    useEffect(() => {
        if (active) return;
        // Also clean up detached targets, which cannot emit transitionend.
        const timeout = window.setTimeout(() => remove(block), 240);
        return () => window.clearTimeout(timeout);
    }, [active, block, remove]);
    useLayoutEffect(() => {
        block.classList.add('reading-glass-active');
        if (getComputedStyle(block).position === 'static') block.classList.add('reading-glass-position');
        return () => {
            block.classList.remove('reading-glass-active', 'reading-glass-position');
        };
    }, [block]);

    return (
        <span className={active ? 'reading-glass-layer is-visible' : 'reading-glass-layer'}
            aria-hidden="true">
            <GlassSurface />
        </span>
    );
}

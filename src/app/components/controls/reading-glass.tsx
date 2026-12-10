import {useEffect, useLayoutEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import {LiquidGlass} from '@vepando/liquid-glass-react';
import {clearOptics} from './lens-optics';

const blocks = [
    '.profile-heading', '.intro-text', '.issue-row', '.body-text', '.detail-header', '.finder-search',
    '.sidebar-item', '.file-item', '.list-row', '.context-menu-item', '.glass-segmented__item',
    '.wanderlist-header hgroup', '.destination-card', '.about-modal-body', '.footbar a',
    '.legend-item', '.panel-header', '.rheostat-header', '.event-title', '.task-description',
].join(',');

function wallpaper() {
    const url = getComputedStyle(document.body).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
    if (!url || new URL(url, location.href).origin !== location.origin) return;
    const image = new Image();
    image.src = url;
    return image;
}

// Sample the fixed, center/cover wallpaper beneath the block, then composite
// the enclosing panels' solid fills and the reading glass tint in paint order.
function readingColor(block: HTMLElement, tint: string, image?: HTMLImageElement) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 5;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 'inherit';
    const fill = (color: string) => {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 5, 5);
    };
    fill(getComputedStyle(document.body).backgroundColor);
    if (image?.naturalWidth) {
        const rect = block.getBoundingClientRect();
        const scale = Math.max(innerWidth / image.naturalWidth, innerHeight / image.naturalHeight);
        const x = (rect.left - (innerWidth - image.naturalWidth * scale) / 2) / scale;
        const y = (rect.top - (innerHeight - image.naturalHeight * scale) / 2) / scale;
        ctx.drawImage(image, x, y, rect.width / scale, rect.height / scale, 0, 0, 5, 5);
    }
    const layers: string[] = [];
    for (let el: HTMLElement | null = block; el && el !== document.body; el = el.parentElement)
        layers.push(getComputedStyle(el).backgroundColor);
    layers.reverse().forEach(fill);
    fill(tint);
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
    const [block, setBlock] = useState<HTMLElement | null>(null);
    const [blur, setBlur] = useState(0);
    const compactLens = block?.matches(':is(.works-window, .contact-window) .issue-row');
    const tint = compactLens ? 'transparent' : 'rgba(255,255,255,.16)';
    const blurRatio = compactLens ? .05 : .02;
    useEffect(() => {
        const track = (event: PointerEvent) => {
            const node = event.type === 'pointerout' ? event.relatedTarget : event.target;
            setBlock(event.pointerType === 'mouse' && node instanceof Element && node.closest('#root') &&
                !node.closest('#topbar') ? node.closest<HTMLElement>(blocks) : null);
        };
        const clear = () => setBlock(null);
        document.addEventListener('pointerover', track);
        document.addEventListener('pointerout', track);
        window.addEventListener('blur', clear);
        return () => {
            document.removeEventListener('pointerover', track);
            document.removeEventListener('pointerout', track);
            window.removeEventListener('blur', clear);
        };
    }, []);
    useLayoutEffect(() => {
        if (!block) return;
        const image = wallpaper();
        const update = () => {
            const {width, height} = block.getBoundingClientRect();
            setBlur(Math.min(width, height) * blurRatio);
            block.style.setProperty('--reading-ink', readingColor(block, tint, image));
        };
        block.classList.add('reading-glass-active');
        if (getComputedStyle(block).position === 'static') block.classList.add('reading-glass-position');
        update();
        image?.addEventListener('load', update);
        const observer = new ResizeObserver(update);
        observer.observe(block);
        window.addEventListener('scroll', update, true);
        return () => {
            observer.disconnect();
            window.removeEventListener('scroll', update, true);
            image?.removeEventListener('load', update);
            block.classList.remove('reading-glass-active', 'reading-glass-position');
            block.style.removeProperty('--reading-ink');
        };
    }, [block, tint, blurRatio]);

    return block && createPortal(<LiquidGlass render={<span />} className="reading-glass-layer"
        {...clearOptics} profile={compactLens ? "circle" : clearOptics.profile} variant="clear" bezel={4} thickness={9} blur={blur}
        tint={tint} aria-hidden="true" />, block);
}

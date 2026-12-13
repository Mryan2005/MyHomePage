import {useId, useRef} from 'react';
import {useIsoLayoutEffect} from '../controls/glass-spring';
import {renderRim} from '../controls/lens-optics';
import {attachPressure, setResponse} from './motion';
import './glass-surface.scss';

export function GlassSurface({variant = 'clear'}: {variant?: 'clear' | 'lens' | 'trim'}) {
    const id = 'rim-' + useId();
    const surface = useRef<HTMLSpanElement>(null);
    const light = useRef<HTMLCanvasElement>(null);
    const filter = useRef<SVGFilterElement>(null);
    const image = useRef<SVGFEImageElement>(null);
    const displacement = useRef<SVGFEDisplacementMapElement>(null);

    useIsoLayoutEffect(() => {
        const node = surface.current;
        const canvas = light.current;
        if (!node || !canvas || !filter.current || !window.ResizeObserver) return;
        const host = node.parentElement!;
        // Keep the client filter reference consistent across SSR hydration.
        filter.current.id = id;
        const supported = window.CSS?.supports('backdrop-filter', 'url(#rim)');
        let detach: (() => void) | undefined;
        let lastSize = '';
        const update = () => {
            const {offsetWidth: width, offsetHeight: height} = node;
            if (!width || !height) return;
            const style = getComputedStyle(node);
            const corner = style.borderTopLeftRadius;
            const shape = style.getPropertyValue('corner-top-left-shape').match(/superellipse\(([.\d]+)\)/);
            const exponent = shape ? 2 ** Number(shape[1]) : 2;
            const shortSide = Math.min(width, height);
            const radius = parseFloat(corner) * (corner.endsWith('%') ? shortSide / 100 : 1);
            const rim = Math.min(shortSide / 2, parseFloat(style.getPropertyValue('--rim-width')));
            const depth = parseFloat(style.getPropertyValue('--glass-depth'));
            const size = [width, height, radius, rim, depth, exponent].join('/');
            if (size === lastSize) return;
            lastSize = size;
            detach?.();
            node.style.scale = '';
            let previous = NaN;
            const paint = (strain: number) => {
                if (strain === previous) return;
                previous = strain;
                const thickness = depth / (1 + strain);
                const map = renderRim(canvas, width, height, radius, rim, thickness, strain, exponent);
                if (!map || !supported) return;
                image.current?.setAttribute('href', map);
                displacement.current?.setAttribute('scale', String(2 * thickness));
                node.style.backdropFilter = 'url(#' + id + ')';
            };
            paint(0);
            if (variant === 'lens' || host.matches('.nav-drop, .footbar, .notification-card, .reading-glass-layer, [role="group"]')) {
                if (host.matches('.nav-drop, .segment-lens')) setResponse(host, shortSide);
                detach = attachPressure(node, strain => {
                    // Bound raster work for long articles. The same transform
                    // carries both optical passes on large surfaces.
                    if (width * height <= 48000) paint(Math.round(strain * 256) / 256);
                    else {
                        displacement.current?.setAttribute('scale', String(2 * depth / (1 + strain)));
                        canvas.style.opacity = String(Math.min(1, 1 - strain));
                    }
                });
            }
        };
        const observer = new ResizeObserver(update);
        observer.observe(node);
        return () => {
            detach?.();
            observer.disconnect();
        };
    }, [id, variant]);

    return (
        <span ref={surface} className={`glass-surface glass-${variant}`} aria-hidden="true">
            <svg width="0" height="0" focusable="false">
                <filter ref={filter} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
                    <feImage ref={image} width="100%" height="100%" preserveAspectRatio="none" result="offsets" />
                    <feDisplacementMap ref={displacement} in="SourceGraphic" in2="offsets"
                        xChannelSelector="R" yChannelSelector="G" result="transmitted" />
                    <feColorMatrix in="offsets" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 1 0 0" result="fraction" />
                    <feConvolveMatrix in="transmitted" order="3" kernelMatrix="1 2 1 2 4 2 1 2 1"
                        divisor="16" edgeMode="duplicate" result="diffuse" />
                    <feComposite in="diffuse" in2="fraction" operator="in" result="scattered" />
                    <feComposite in="scattered" in2="transmitted" operator="over" />
                </filter>
            </svg>
            <canvas ref={light} width="0" height="0" />
        </span>
    );
}

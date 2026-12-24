import {useId, useRef} from 'react';
import {useIsoLayoutEffect} from '../controls/glass-spring';
import {renderRim} from '../controls/lens-optics';
import {attachPressure, setResponse} from './motion';
import {registerBackdrop} from './backdrop';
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
        let backdrop: ReturnType<typeof registerBackdrop> | undefined;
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
            const strength = parseFloat(style.getPropertyValue('--glass-strength') || '1');
            const depth = parseFloat(style.getPropertyValue('--glass-depth')) * strength;
            const size = [window.devicePixelRatio, width, height, radius, rim, depth, exponent].join('/');
            if (size === lastSize) return;
            lastSize = size;
            detach?.();
            backdrop?.remove();
            node.style.scale = '';
            canvas.style.opacity = '';
            const optics = renderRim(canvas, width, height, radius, rim, depth, exponent);
            if (optics && supported) {
                image.current?.setAttribute('href', optics.url);
                displacement.current?.setAttribute('scale', String(2 * depth));
                node.style.backdropFilter = 'url(#' + id + ')';
            }
            const local = host.matches('.profile-content-panel .reading-glass-layer');
            if (optics && (local || host.matches('.profile-layout, .status-window, :is(.works-window, .contact-window) :is(.issue-window, .issue-row)'))) {
                backdrop = registerBackdrop(node, optics.map, Math.max(radius, rim) + 1, depth, local);
            }
            if (variant === 'lens' || host.matches('.nav-drop, .footbar, .notification-card, .reading-glass-layer, [role="group"]')) {
                if (host.matches('.nav-drop, .segment-lens')) setResponse(host, shortSide);
                detach = attachPressure(node, strain => {
                    // Scale both optical maps together without invalidating SVG filters.
                    const thickness = 1 / (1 + strain);
                    backdrop?.stretch(1 + strain);
                    canvas.style.opacity = thickness < 1 ? String(thickness * strength) : '';
                }, !backdrop || local);
            }
        };
        const observer = new ResizeObserver(update);
        observer.observe(node);
        return () => {
            detach?.();
            backdrop?.remove();
            observer.disconnect();
        };
    }, [id, variant]);

    return (
        <span ref={surface} className={`glass-surface glass-${variant}`} aria-hidden="true">
            {/* A zero-sized viewport can turn the displacement texture into a constant offset. */}
            <svg style={{width: '100%', height: '100%'}} focusable="false">
                <filter ref={filter} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
                    <feImage ref={image} width="100%" height="100%" preserveAspectRatio="none" result="offsets" />
                    <feDisplacementMap ref={displacement} in="SourceGraphic" in2="offsets"
                        xChannelSelector="R" yChannelSelector="G" />
                </filter>
            </svg>
            <canvas ref={light} width="0" height="0" />
        </span>
    );
}

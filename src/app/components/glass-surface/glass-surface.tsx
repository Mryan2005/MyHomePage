import {useId, useRef} from 'react';
import {useIsoLayoutEffect} from '../controls/glass-spring';
import {bezel, displacementMap, ior, thickness} from '../controls/lens-optics';
import './glass-surface.scss';

export function GlassSurface({variant = 'clear', droplet = false}: {variant?: 'clear' | 'lens'; droplet?: boolean}) {
    const id = 'rim-' + useId();
    const surface = useRef<HTMLSpanElement>(null);
    const filter = useRef<SVGFilterElement>(null);
    const image = useRef<SVGFEImageElement>(null);
    const displacement = useRef<SVGFEDisplacementMapElement>(null);

    useIsoLayoutEffect(() => {
        const node = surface.current;
        if (!node || !window.CSS?.supports('backdrop-filter', 'url(#rim)') || !window.ResizeObserver) return;
        let lastSize = '';
        const update = () => {
            const {offsetWidth: width, offsetHeight: height} = node;
            if (!width || !height) return;
            const style = getComputedStyle(node);
            const radius = parseFloat(style.borderTopLeftRadius);
            const rim = droplet ? bezel : parseFloat(style.getPropertyValue('--rim-width'));
            const depth = droplet ? thickness : parseFloat(style.getPropertyValue('--glass-depth'));
            const size = [width, height, radius, rim, depth].join('/');
            if (size === lastSize) return;
            lastSize = size;
            const map = displacementMap(width, height, radius, rim, depth, droplet ? ior : 1.5);
            if (!map) return;
            // Assign both ends together, even if prerender and client trees differ.
            if (!filter.current) return;
            filter.current.id = id;
            image.current?.setAttribute('href', map);
            displacement.current?.setAttribute('scale', String(2 * depth));
            node.style.backdropFilter = 'url(#' + id + ')';
        };
        const observer = new ResizeObserver(update);
        observer.observe(node);
        return () => observer.disconnect();
    }, [droplet, id]);

    return (
        <span ref={surface} className={`glass-surface glass-${variant}`} aria-hidden="true">
            <svg width="0" height="0" focusable="false">
                <filter ref={filter} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
                    <feImage ref={image} width="100%" height="100%" preserveAspectRatio="none" result="offsets" />
                    <feDisplacementMap ref={displacement} in="SourceGraphic" in2="offsets"
                        xChannelSelector="R" yChannelSelector="G" />
                </filter>
            </svg>
        </span>
    );
}

import {
    afterNextRender,
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    DOCUMENT,
    effect,
    ElementRef,
    inject,
    input,
    signal,
} from '@angular/core';
import {LiquidGlassFilterService} from 'angular-liquid-glass';
import {createEdgeOptics, limitRefractionScale} from './edge-optics';

const SVG_NS = 'http://www.w3.org/2000/svg';
let nextFilterId = 0;

@Component({
    selector: 'app-glass-surface',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {'aria-hidden': 'true'},
    template: `
        @if (optics(); as edge) {
            <span class="refraction" [style.--glass-filter]="edge.filter"></span>
            <span class="reflection" [style.background-image]="edge.reflection"></span>
        }
    `,
    styleUrl: './glass-surface.scss',
})
export class GlassSurface {
    readonly scale = input(110);
    protected readonly optics = signal<{filter: string; reflection: string} | null>(null);
    private readonly filterId = `homepage-glass-${nextFilterId++}`;

    constructor() {
        const document = inject(DOCUMENT);
        const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
        const destroy = inject(DestroyRef);
        const filters = inject(LiquidGlassFilterService);

        const bevelWidth = signal(0);
        effect(() => filters.setScale(this.filterId, limitRefractionScale(this.scale(), bevelWidth())));

        afterNextRender(() => {
            const window = document.defaultView;
            if (!window) return;

            const removeFilter = filters.create(this.filterId, 0);
            destroy.onDestroy(removeFilter);
            const filter = document.getElementById(this.filterId);
            const turbulence = filter?.querySelector('feTurbulence');
            const displacement = filter?.querySelector('feDisplacementMap');
            if (!filter || !turbulence || !displacement) return;

            const map = document.createElementNS(SVG_NS, 'feImage');
            map.setAttribute('preserveAspectRatio', 'none');
            map.setAttribute('result', 'edgeMap');
            turbulence.replaceWith(map);

            filter.setAttribute('x', '0');
            filter.setAttribute('y', '0');
            filter.setAttribute('width', '100%');
            filter.setAttribute('height', '100%');
            filter.setAttribute('color-interpolation-filters', 'sRGB');
            displacement.setAttribute('in2', 'edgeMap');
            displacement.setAttribute('xChannelSelector', 'R');
            displacement.setAttribute('yChannelSelector', 'G');
            displacement.setAttribute('result', 'bentBackdrop');

            // The blue channel feathers the warped pixels into the original background.
            const opacity = document.createElementNS(SVG_NS, 'feColorMatrix');
            opacity.setAttribute('in', 'edgeMap');
            opacity.setAttribute('type', 'matrix');
            opacity.setAttribute('values', '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 1 0 0');
            opacity.setAttribute('result', 'edgeOpacity');
            displacement.before(opacity);

            const blend = document.createElementNS(SVG_NS, 'feComposite');
            blend.setAttribute('in', 'bentBackdrop');
            blend.setAttribute('in2', 'edgeOpacity');
            blend.setAttribute('operator', 'in');
            filter.append(blend);

            const observer = new ResizeObserver(([{contentRect: {width, height}}]) => {
                if (width < 1 || height < 1) return;
                const style = window.getComputedStyle(host);
                const radiusValue = style.borderTopLeftRadius;
                const radius = parseFloat(radiusValue) *
                    (radiusValue.endsWith('%') ? Math.min(width, height) / 100 : 1);
                const rim = Math.min(width / 2, height / 2,
                    parseFloat(style.getPropertyValue('--liquid-bevel-width')));
                const edge = createEdgeOptics(document, width, height, radius, rim);
                if (!edge) return;

                bevelWidth.set(rim);

                map.setAttribute('width', String(width));
                map.setAttribute('height', String(height));
                map.setAttribute('href', edge.displacement);
                this.optics.set({
                    filter: `url("#${this.filterId}")`,
                    reflection: `url("${edge.reflection}")`,
                });
            });

            observer.observe(host);
            destroy.onDestroy(() => observer.disconnect());
        });
    }
}

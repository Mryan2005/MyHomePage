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
import {createEdgeDisplacementMap} from './edge-displacement-map';

const SVG_NS = 'http://www.w3.org/2000/svg';
let nextFilterId = 0;

@Component({
    selector: 'app-glass-surface',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {'aria-hidden': 'true'},
    template: '<span class="refraction" [style.--glass-filter]="filter()"></span>',
    styleUrl: './glass-surface.scss',
})
export class GlassSurface {
    readonly scale = input(78);
    protected readonly filter = signal<string | null>(null);
    private readonly filterId = `homepage-glass-${nextFilterId++}`;

    constructor() {
        const document = inject(DOCUMENT);
        const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
        const destroy = inject(DestroyRef);
        const filters = inject(LiquidGlassFilterService);

        effect(() => filters.setScale(this.filterId, this.scale()));

        afterNextRender(() => {
            const window = document.defaultView;
            if (!window || !CSS.supports('mask-composite', 'exclude')) return;

            const removeFilter = filters.create(this.filterId, this.scale());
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

            const observer = new ResizeObserver(([{contentRect: {width, height}}]) => {
                if (width < 1 || height < 1) return;
                const style = window.getComputedStyle(host);
                const radiusValue = style.borderTopLeftRadius;
                const radius = parseFloat(radiusValue) *
                    (radiusValue.endsWith('%') ? Math.min(width, height) / 100 : 1);
                const rim = parseFloat(style.getPropertyValue('--liquid-bevel-width'));
                const mapImage = createEdgeDisplacementMap(document, width, height, radius, rim);
                if (!mapImage) return;

                map.setAttribute('width', String(width));
                map.setAttribute('height', String(height));
                map.setAttribute('href', mapImage);
                this.filter.set(`url("#${this.filterId}")`);
            });

            observer.observe(host);
            destroy.onDestroy(() => observer.disconnect());
        });
    }
}

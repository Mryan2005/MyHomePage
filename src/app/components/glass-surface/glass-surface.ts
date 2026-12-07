import {ChangeDetectionStrategy, Component, input} from '@angular/core';
import {LiquidGlassCardComponent} from 'angular-liquid-glass';

@Component({
    selector: 'app-glass-surface',
    imports: [LiquidGlassCardComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {'aria-hidden': 'true'},
    template: `
        <angular-liquid-glass-card
            width="100%"
            height="100%"
            borderRadius="var(--liquid-surface-radius, 28px)"
            [blur]="blur()"
            saturation="140%"
            [scale]="scale()"
            background="var(--glass-tint)"
        />
    `,
    styles: `
        :host {
            position: absolute;
            inset: 0;
            z-index: -1;
            display: block;
            pointer-events: none;
            border-radius: inherit;
            --glass-tint: var(--liquid-surface-tint, linear-gradient(145deg, rgba(255, 255, 255, .77), rgba(215, 237, 255, .50)));
        }

        angular-liquid-glass-card {
            display: block;
            width: 100%;
            height: 100%;
            border-radius: inherit;
        }

        @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
            :host {
                --glass-tint: linear-gradient(145deg, #eef7ff, #dcecfb);
            }
        }
    `,
})
export class GlassSurface {
    readonly blur = input('12px');
    readonly scale = input(22);
}

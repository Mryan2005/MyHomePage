import {ChangeDetectionStrategy, Component} from '@angular/core';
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
            blur="0px"
            saturation="140%"
            [scale]="120"
            background="transparent"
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
        }

        angular-liquid-glass-card {
            display: block;
            width: 100%;
            height: 100%;
            border-radius: inherit;
        }
    `,
})
export class GlassSurface {}

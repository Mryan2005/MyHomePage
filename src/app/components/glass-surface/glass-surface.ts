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
            blur="0px"
            saturation="100%"
            [scale]="scale()"
            background="transparent"
        />
    `,
    styleUrl: './glass-surface.scss',
})
export class GlassSurface {
    readonly scale = input(78);
}

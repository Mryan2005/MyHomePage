import {LiquidGlass} from '@vepando/liquid-glass-react';
import '@vepando/liquid-glass-react/style.css';
import {clearOptics} from '../controls/lens-optics';
import './glass-surface.scss';

export function GlassSurface({variant = 'clear'}: {variant?: 'clear' | 'lens'}) {
    return (
        <LiquidGlass
            render={<span />}
            className="glass-surface"
            variant={variant}
            {...clearOptics}
            aria-hidden="true"
        />
    );
}

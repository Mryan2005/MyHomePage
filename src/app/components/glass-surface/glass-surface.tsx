import {LiquidGlass} from '@vepando/liquid-glass-react';
import '@vepando/liquid-glass-react/style.css';
import {clearOptics, dropletOptics} from '../controls/lens-optics';
import './glass-surface.scss';

export function GlassSurface({variant = 'clear', droplet = false}: {variant?: 'clear' | 'lens'; droplet?: boolean}) {
    return (
        <LiquidGlass
            render={<span />}
            className="glass-surface"
            variant={variant}
            {...(droplet ? dropletOptics : clearOptics)}
            aria-hidden="true"
        />
    );
}

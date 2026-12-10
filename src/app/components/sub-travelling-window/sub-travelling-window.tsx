import {GlassPanel} from '../controls/glass-controls';
import './sub-travelling-window.scss';

export function Travel() {
    return (
        <GlassPanel aria-label="旅行地图" className="travel-window travel-glass">
            <iframe src="https://where-have-i-been-in-my-life.mryan2005.top/" title="Travel" />
        </GlassPanel>
    );
}

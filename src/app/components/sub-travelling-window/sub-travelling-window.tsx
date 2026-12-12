import {GlassPanel} from '../controls/glass-controls';
import './sub-travelling-window.scss';

const mapUrl = 'https://where-have-i-been-in-my-life.mryan2005.top/';

export function Travel() {
    return (
        <GlassPanel aria-label="旅行地图" className="travel-window travel-glass">
            <h1 className="sr-only">Mryan2005 的旅行足迹</h1>
            <a href={mapUrl} className="sr-only focus:not-sr-only">直接打开「我去过的地方」互动地图</a>
            <noscript>旅行地图需要开启 JavaScript 才能缩放和查看地点。</noscript>
            <iframe src={mapUrl} title="Travel" />
        </GlassPanel>
    );
}

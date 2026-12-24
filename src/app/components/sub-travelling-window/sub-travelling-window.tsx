import {localize, useLocale} from '../../i18n';
import {GlassPanel} from '../controls/glass-controls';
import './sub-travelling-window.scss';

const mapUrl = 'https://where-have-i-been-in-my-life.mryan2005.top/';

export function Travel() {
    const locale = useLocale();
    const title = localize(locale, '旅行地图', '旅行地圖', 'Travel map', '旅の地図');
    return (
        <GlassPanel aria-label={title} className="travel-window travel-glass">
            <h1 className="sr-only">
                {localize(locale, 'Mryan2005 的旅行足迹', 'Mryan2005 的旅行足跡', 'Mryan2005’s travels', 'Mryan2005 の旅の記録')}
            </h1>
            <a href={mapUrl} className="sr-only focus:not-sr-only">
                {localize(locale, '直接打开「我去过的地方」互动地图', '直接開啟「我去過的地方」互動地圖',
                    'Open the “Places I’ve Been” interactive map', '「行ったことのある場所」のインタラクティブマップを開く')}
            </a>
            <noscript>
                {localize(locale, '旅行地图需要开启 JavaScript 才能缩放和查看地点。', '請啟用 JavaScript 以縮放地圖並查看地點。',
                    'Enable JavaScript to zoom in and explore the map.', '地図を拡大・縮小して各地点を見るには、JavaScript を有効にしてください。')}
            </noscript>
            <iframe src={mapUrl} title={title} />
        </GlassPanel>
    );
}

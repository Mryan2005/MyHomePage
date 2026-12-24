import {localize, useLocale} from '../../i18n';
import {GlassSurface} from '../glass-surface/glass-surface';
import {GlassLink, GlassPanel} from '../controls/glass-controls';
import {workslist as works} from '../../data/works';
import './sub-works-list-window.scss';

export function Works() {
    const locale = useLocale();
    return (
        <div className="works-window">
            <GlassPanel aria-label={localize(locale, '作品', '作品', 'Works', '作品')} className="issue-window">
                <h1 className="sr-only">{localize(locale, 'Mryan2005 的个人代表项目与开源作品', 'Mryan2005 的代表專案與開源作品', 'Selected projects by Mryan2005', 'Mryan2005 の主なプロジェクト')}</h1>
                <ul role="list" className="issue-list">
                    {works.map((work) => (
                        <li key={work.url} className="issue-row">
                            <GlassSurface variant="lens" />
                            <GlassLink href={work.url}>
                                <span className="issue-title"> {work.title[locale]} </span>
                            </GlassLink>
                            <span className="status">
                                <span
                                    className={(
                                        'badge' +
                                        (work.public ? ' done' : '') +
                                        (!work.public ? ' working' : '')
                                    ).trim()}
                                >
                                    <GlassSurface variant="trim" />
                                    {' '}
                                    {work.public
                                        ? localize(locale, '公开仓库', '公開儲存庫', 'Public Repo', '公開')
                                        : localize(locale, '私有仓库', '私人儲存庫', 'Private Repo', '非公開')}{' '}
                                </span>
                            </span>
                        </li>
                    ))}
                </ul>
            </GlassPanel>
        </div>
    );
}

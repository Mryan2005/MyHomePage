import {GlassSurface} from '../glass-surface/glass-surface';
import {GlassLink, GlassPanel} from '../controls/glass-controls';
import {workslist as works} from '../../data/works';
import './sub-works-list-window.scss';

export function Works() {
    return (
        <div className="works-window">
            <GlassPanel aria-label="Works" className="issue-window">
                <h1 className="sr-only">Mryan2005 的个人代表项目与开源作品</h1>
                <ul role="list" className="issue-list">
                    {works.map((work) => (
                        <li key={work.url} className="issue-row">
                            <GlassSurface variant="lens" />
                            <GlassLink href={work.url}>
                                <span className="issue-title"> {work.title} </span>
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
                                    {work.public ? 'Public Repo' : 'Private Repo'}{' '}
                                </span>
                            </span>
                        </li>
                    ))}
                </ul>
            </GlassPanel>
        </div>
    );
}

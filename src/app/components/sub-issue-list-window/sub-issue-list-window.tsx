import {GlassButton, GlassPanel} from '../controls/glass-controls';
import {useEffect, useMemo, useState} from 'react';
import MarkdownIt from '@mryan2005/markdown-it-new';
import type {GithubDiscussion} from '../../interfaces/github-discussion';
import {fetchJson, filterDiscussions, getDiscussions, getStatus, getTimeAgo} from '../../services/discussions';
import {useSite} from '../../services/site-state';
import './sub-issue-list-window.scss';

const markdown = new MarkdownIt({iframe: true, taskLists: true});

function formatDate(isoDate: string) {
    const date = new Date(isoDate);
    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0'),
    ].join('-');
}

export function Now() {
    const {showPause, showDone} = useSite();
    const [allDiscussions, setAllDiscussions] = useState<GithubDiscussion[]>([]);
    const [selected, selectDiscussion] = useState<GithubDiscussion>();
    const [lastUpdated, setLastUpdated] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const controller = new AbortController();
        const {signal} = controller;
        async function load() {
            try {
                const discussions = await getDiscussions(signal);
                if (signal.aborted) return;
                setAllDiscussions(discussions);
                try {
                    const timestamp = await fetchJson<{lastUpdated?: string}>('/assets/update-time.json', signal);
                    if (!signal.aborted && timestamp.lastUpdated) setLastUpdated(formatDate(timestamp.lastUpdated));
                } catch {
                    // The update time is optional.
                }
            } catch {
                if (!signal.aborted) setError('加载失败');
            } finally {
                if (!signal.aborted) setLoading(false);
            }
        }
        void load();
        return () => controller.abort();
    }, []);

    useEffect(() => selectDiscussion(undefined), [showPause, showDone]);
    const discussions = useMemo(() => {
        const categories = [...new Set(allDiscussions.map((d) => d.category?.name).filter(Boolean))].sort();
        const category = categories.includes('Task') ? 'Task' : (categories[0] ?? '');
        return filterDiscussions(allDiscussions, category, showPause, showDone);
    }, [allDiscussions, showPause, showDone]);

    const selectedDiscussion = selected && discussions.includes(selected) ? selected : discussions[0];
    // The existing renderer escapes raw HTML and validates embedded HTTPS iframes.
    const selectedDiscussionBodyHtml = useMemo(
        () => markdown.render(selectedDiscussion?.body?.trim() || '暂无详情描述'),
        [selectedDiscussion],
    );

    return (
        <div className="now-window">
            <GlassPanel aria-label="近况" className="status-window">
                {loading ? <div className="loading">Loading...</div> : null}

                {error ? <div className="error">{error}</div> : null}

                {!loading && !error && allDiscussions.length === 0 ? <div className="empty">No Task found</div> : null}

                {!loading && !error && allDiscussions.length ? (
                    <div className="status-layout">
                        <aside aria-label="任务列表" className="list-panel">
                            <div className="list-title">
                                {' 夜桜閑客最近过得怎么样了？ '}
                                {lastUpdated ? (
                                    <span className="update-time">
                                        {'（Updated: '}
                                        {lastUpdated}
                                        {'）'}
                                    </span>
                                ) : null}
                            </div>
                            <div className="list-divider" />
                            <p className="list-subtitle">
                                如果你是一位一年没见的朋友，我和你喝咖啡，该和你说些什么好呢？
                            </p>
                            <div className="issue-list">
                                {discussions.map((discussion) => (
                                    <GlassButton
                                        key={discussion.url}
                                        className={(
                                            'issue-row' + (selectedDiscussion?.url === discussion.url ? ' active' : '')
                                        ).trim()}
                                        type="button"
                                        onClick={() => selectDiscussion(discussion)}
                                    >
                                        <div className="row-main">
                                            <div className="issue-title">{discussion.title}</div>
                                            <div className="issue-time">{getTimeAgo(discussion.createdAt)}</div>
                                        </div>
                                        <span
                                            className={(
                                                'badge' +
                                                (getStatus(discussion) === 'Cancelled' ? ' cancelled' : '') +
                                                (getStatus(discussion) === 'Pause' ? ' pause' : '') +
                                                (getStatus(discussion) === 'Ongoing' ? ' working' : '') +
                                                (getStatus(discussion) === 'Done' ? ' done' : '')
                                            ).trim()}
                                        >
                                            {' '}
                                            {getStatus(discussion)}{' '}
                                        </span>
                                    </GlassButton>
                                ))}

                                {discussions.length === 0 ? <div className="empty">没有匹配的任务</div> : null}
                            </div>
                        </aside>
                        <article aria-label="任务详情" className="detail-panel">
                            <header className="detail-header">
                                <h2>{selectedDiscussion?.title}</h2>
                                <span
                                    className={(
                                        'badge' +
                                        (selectedDiscussion && getStatus(selectedDiscussion) === 'Cancelled'
                                            ? ' cancelled'
                                            : '') +
                                        (selectedDiscussion && getStatus(selectedDiscussion) === 'Pause'
                                            ? ' pause'
                                            : '') +
                                        (selectedDiscussion && getStatus(selectedDiscussion) === 'Ongoing'
                                            ? ' working'
                                            : '') +
                                        (selectedDiscussion && getStatus(selectedDiscussion) === 'Done' ? ' done' : '')
                                    ).trim()}
                                >
                                    {' '}
                                    {selectedDiscussion ? getStatus(selectedDiscussion) : ''}{' '}
                                </span>
                            </header>
                            <div className="meta-line" />
                            <div className="body-text">
                                <div dangerouslySetInnerHTML={{__html: selectedDiscussionBodyHtml}} />
                            </div>
                        </article>
                    </div>
                ) : null}
            </GlassPanel>
        </div>
    );
}

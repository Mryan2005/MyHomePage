import {GlassSurface} from '../glass-surface/glass-surface';
import {GlassButton, GlassPanel} from '../controls/glass-controls';
import {useEffect, useMemo, useState} from 'react';
import MarkdownIt from '@mryan2005/markdown-it-new';
import type {GithubDiscussion} from '../../interfaces/github-discussion';
import {localize, useLocale, type Locale} from '../../i18n';
import {fetchJson, filterDiscussions, getDiscussions, getStatus, getTimeAgo, statusLabel} from '../../services/discussions';
import {useSite} from '../../services/site-state';
import snapshot from '../../../assets/discussions.json';
import {lastUpdated as snapshotDate} from '../../../assets/update-time.json';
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

const badgeClasses = {Cancelled: 'cancelled', Pause: 'pause', Ongoing: 'working', Done: 'done'};

function StatusBadge({discussion, locale}: {discussion: GithubDiscussion; locale: Locale}) {
    const status = getStatus(discussion);
    return (
        <span className={`badge ${badgeClasses[status]}`}>
            <GlassSurface variant="trim" />
            {statusLabel(locale, status)}
        </span>
    );
}

export function Now() {
    const locale = useLocale();
    const {showPause, showDone} = useSite();
    const [allDiscussions, setAllDiscussions] = useState<GithubDiscussion[]>(snapshot);
    const [selected, selectDiscussion] = useState<GithubDiscussion>();
    const [lastUpdated, setLastUpdated] = useState(snapshotDate.slice(0, 10));
    const [live, setLive] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        const {signal} = controller;
        setLive(true);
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
                // The build already includes the latest published snapshot.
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
    const noDetails = localize(locale, '暂无详情描述', '暫無詳細說明', 'No details yet.', '詳細はまだありません。');
    // The existing renderer escapes raw HTML and validates embedded HTTPS iframes.
    const selectedDiscussionBodyHtml = useMemo(
        () => markdown.render(selectedDiscussion?.body?.trim() || noDetails),
        [selectedDiscussion, noDetails],
    );

    return (
        <div className="now-window">
            <GlassPanel aria-label={localize(locale, '近况', '近況', 'Now', '近況')} className="status-window">
                {allDiscussions.length === 0 ? (
                    <div className="empty">{localize(locale, '暂无任务', '暫無任務', 'No tasks found.', 'タスクはありません。')}</div>
                ) : (
                    <div className="status-layout">
                        <aside aria-label={localize(locale, '任务列表', '任務清單', 'Task list', 'タスク一覧')} className="list-panel">
                            <GlassSurface variant="trim" />
                            <h1 className="list-title">
                                {localize(
                                    locale,
                                    '夜桜閑客最近过得怎么样了？',
                                    '夜桜閑客最近過得怎麼樣了？',
                                    'What’s Mryan2005 been up to?',
                                    '夜桜閑客は最近どうしてる？',
                                )}
                                {lastUpdated ? (
                                    <span className="update-time">
                                        {localize(
                                            locale,
                                            `（更新于 ${lastUpdated}）`,
                                            `（更新於 ${lastUpdated}）`,
                                            ` (Updated ${lastUpdated})`,
                                            `（${lastUpdated} 更新）`,
                                        )}
                                    </span>
                                ) : null}
                            </h1>
                            <div className="list-divider" />
                            <p className="list-subtitle">
                                {localize(
                                    locale,
                                    '如果你是一位一年没见的朋友，我和你喝咖啡，该和你说些什么好呢？',
                                    '如果你是一位一年沒見的朋友，我和你喝咖啡，該和你說些什麼好呢？',
                                    'If we met for coffee after a year apart, what would I tell you?',
                                    '一年ぶりに会う友だちとコーヒーを飲むなら、何を話そうかな？',
                                )}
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
                                            <div className="issue-time">
                                                <time dateTime={discussion.createdAt}>
                                                    {live ? getTimeAgo(discussion.createdAt, locale) : discussion.createdAt.slice(0, 10)}
                                                </time>
                                            </div>
                                        </div>
                                        <StatusBadge discussion={discussion} locale={locale} />
                                    </GlassButton>
                                ))}

                                {discussions.length === 0 ? (
                                    <div className="empty">
                                        {localize(locale, '没有匹配的任务', '沒有符合條件的任務', 'No matching tasks.', '条件に合うタスクはありません。')}
                                    </div>
                                ) : null}
                            </div>
                        </aside>
                        <article aria-label={localize(locale, '任务详情', '任務詳情', 'Task details', 'タスクの詳細')} className="detail-panel">
                            <GlassSurface variant="trim" />
                            <header className="detail-header">
                                <GlassSurface variant="trim" />
                                <h2>{selectedDiscussion?.title}</h2>
                                {selectedDiscussion ? <StatusBadge discussion={selectedDiscussion} locale={locale} /> : null}
                            </header>
                            <div className="meta-line" />
                            <div className="body-text">
                                <div dangerouslySetInnerHTML={{__html: selectedDiscussionBodyHtml}} />
                            </div>
                        </article>
                    </div>
                )}
            </GlassPanel>
        </div>
    );
}

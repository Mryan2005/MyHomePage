import {localize, type Locale} from '../i18n';
import type {GithubDiscussion} from '../interfaces/github-discussion';

export type DiscussionStatus = 'Cancelled' | 'Pause' | 'Ongoing' | 'Done';

export function statusLabel(locale: Locale, status: DiscussionStatus) {
    switch (status) {
        case 'Ongoing': return localize(locale, '进行中', '進行中', 'Ongoing', '進行中');
        case 'Pause': return localize(locale, '已暂缓', '已暫緩', 'Paused', '保留中');
        case 'Done': return localize(locale, '已完成', '已完成', 'Done', '完了');
        case 'Cancelled': return localize(locale, '已取消', '已取消', 'Cancelled', '中止');
    }
}

export async function fetchJson<T>(url: string, signal: AbortSignal): Promise<T> {
    const response = await fetch(url, {signal});
    if (!response.ok) throw new Error(`Request failed: ${response.status}`);
    return response.json() as Promise<T>;
}

export function getDiscussions(signal: AbortSignal) {
    return fetchJson<GithubDiscussion[]>('/assets/discussions.json', signal);
}

export function getStatus(discussion: GithubDiscussion): DiscussionStatus {
    if (discussion.closed) {
        return discussion.labels.some((label) => label.name === 'Cancelled Task') ? 'Cancelled' : 'Done';
    }
    return discussion.labels.some((label) => label.name === 'Pause') ? 'Pause' : 'Ongoing';
}

export function filterDiscussions(
    discussions: GithubDiscussion[],
    category: string,
    showPause: boolean,
    showDone: boolean,
) {
    const byCategory = discussions.filter((discussion) => !category || discussion.category?.name === category);
    const withStatus = byCategory.map((discussion) => ({discussion, status: getStatus(discussion)}));
    const ongoing = withStatus
        .filter((item) => item.status === 'Ongoing')
        .sort((a, b) => Date.parse(a.discussion.createdAt) - Date.parse(b.discussion.createdAt))
        .slice(0, 10);
    const completed = showDone ? withStatus.filter((item) => item.status === 'Done') : [];
    const cancelled = showDone ? withStatus.filter((item) => item.status === 'Cancelled') : [];
    const paused = showPause ? withStatus.filter((item) => item.status === 'Pause') : [];
    return [...ongoing, ...paused, ...completed, ...cancelled].map((item) => item.discussion);
}

export function getTimeAgo(createdAt: string, locale: Locale): string {
    const minutes = Math.max(1, Math.floor((Date.now() - Date.parse(createdAt)) / 60_000));
    if (!Number.isFinite(minutes)) return createdAt;
    const unit = minutes < 60 ? 'minute' : minutes < 1440 ? 'hour' : 'day';
    const amount = Math.floor(minutes / {minute: 1, hour: 60, day: 1440}[unit]);
    const ago = new Intl.RelativeTimeFormat(locale).format(-amount, unit);
    return localize(locale, `${ago}开始`, `${ago}開始`, `Started ${ago}`, `${ago}に開始`);
}

export function getProgressSegments(discussions: GithubDiscussion[], locale: Locale) {
    const counts = {Ongoing: 0, Pause: 0, Done: 0, Cancelled: 0};
    for (const discussion of discussions) counts[getStatus(discussion)]++;
    const total = discussions.length;
    const segments = [
        {key: 'ongoing', label: statusLabel(locale, 'Ongoing'), count: counts.Ongoing, color: '#58a6ff'},
        {key: 'pause', label: statusLabel(locale, 'Pause'), count: counts.Pause, color: '#d29922'},
        {key: 'done', label: statusLabel(locale, 'Done'), count: counts.Done, color: '#3fb950'},
        {
            key: 'cancelled',
            label: localize(locale, '取消 / 失败', '取消 / 失敗', 'Cancelled / Failed', '中止 / 失敗'),
            count: counts.Cancelled,
            color: '#8b949e',
        },
    ].map((item) => {
        const pct = total ? (item.count / total) * 100 : 0;
        return {...item, pct: Math.round(pct), pctText: pct.toFixed(1) + '%'};
    });
    const last = segments[3];
    last.pct = Math.max(0, 100 - segments.slice(0, 3).reduce((sum, item) => sum + item.pct, 0));
    return segments;
}

import type {GithubDiscussion} from '../interfaces/github-discussion';

export type DiscussionStatus = 'Cancelled' | 'Pause' | 'Ongoing' | 'Done';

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

export function getTimeAgo(createdAt: string): string {
    const minutes = Math.max(1, Math.floor((Date.now() - Date.parse(createdAt)) / 60_000));
    if (minutes < 60) return `最近${minutes}分钟开始的事情`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `最近${hours}小时开始的事情`;
    return `最近${Math.floor(hours / 24)}天前开始的事情`;
}

export function getProgressSegments(discussions: GithubDiscussion[]) {
    const counts = {Ongoing: 0, Pause: 0, Done: 0, Cancelled: 0};
    for (const discussion of discussions) counts[getStatus(discussion)]++;
    const total = discussions.length;
    const segments = [
        {key: 'ongoing', label: 'Ongoing', count: counts.Ongoing, color: '#58a6ff'},
        {key: 'pause', label: 'Pause', count: counts.Pause, color: '#d29922'},
        {key: 'done', label: 'Done', count: counts.Done, color: '#3fb950'},
        {key: 'cancelled', label: 'Cancelled / Failed', count: counts.Cancelled, color: '#8b949e'},
    ].map((item) => {
        const pct = total ? (item.count / total) * 100 : 0;
        return {...item, pct: Math.round(pct), pctText: pct.toFixed(1) + '%'};
    });
    const last = segments[3];
    last.pct = Math.max(0, 100 - segments.slice(0, 3).reduce((sum, item) => sum + item.pct, 0));
    return segments;
}

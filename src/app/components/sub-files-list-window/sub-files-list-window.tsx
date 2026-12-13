import {GlassSurface} from '../glass-surface/glass-surface';
import {useRetained} from '../controls/glass-spring';
import {GlassButton, GlassMenu, GlassPanel, GlassSearch} from '../controls/glass-controls';
import {useEffect, useState, type MouseEvent} from 'react';
import {fileslist} from '../../data/files';
import type {FileEntry} from '../../interfaces/File';
import {useSite} from '../../services/site-state';
import './sub-files-list-window.scss';

interface ContextMenu {
    x: number;
    y: number;
    entry: FileEntry;
    trigger: HTMLElement;
}

function probeUrlViaWindow(url: string, signal: AbortSignal): Promise<boolean> {
    return new Promise((resolve) => {
        const popup = window.open(
            url,
            '_blank',
            'width=10,height=10,left=20000,top=20000,menubar=no,status=no,toolbar=no,scrollbars=no,resizable=no',
        );
        if (!popup) {
            resolve(false);
            return;
        }

        function finish(result: boolean) {
            clearTimeout(timer);
            clearInterval(check);
            signal.removeEventListener('abort', abort);
            if (!popup?.closed) popup?.close();
            resolve(result);
        }
        const abort = () => finish(false);
        const timer = setTimeout(() => finish(!popup.closed), 3500);
        const check = setInterval(() => {
            if (popup.closed) finish(false);
        }, 500);
        signal.addEventListener('abort', abort, {once: true});
    });
}

export function Files() {
    const {pingHandler} = useSite();
    const [files, setFiles] = useState(fileslist);
    const groups = Object.keys(files);
    const [selectedGroup, setSelectedGroup] = useState(() => Object.keys(fileslist)[0] ?? '');
    const [selectedDir, setSelectedDir] = useState(() => Object.keys(fileslist[selectedGroup] ?? {})[0] ?? '');
    const [selectedFile, selectFile] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [sortAsc, setSortAsc] = useState(true);
    const [searchText, setSearchText] = useState('');
    const [contextMenu, setContextMenu] = useState<ContextMenu | null>(null);
    const menu = useRetained(contextMenu);

    useEffect(() => {
        let check: AbortController | undefined;
        async function checkUrls(signal: AbortSignal) {
            for (const [group, dirs] of Object.entries(fileslist)) {
                for (const [dir, entries] of Object.entries(dirs)) {
                    for (const [name, entry] of Object.entries(entries)) {
                        if (signal.aborted) return;
                        let canOpen = false;
                        try {
                            if (entry.url) canOpen = await probeUrlViaWindow(entry.url, signal);
                        } catch {
                            // A blocked or closed popup indicates that this check could not open the file.
                        }
                        if (signal.aborted) return;
                        setFiles((current) => ({
                            ...current,
                            [group]: {
                                ...current[group],
                                [dir]: {
                                    ...current[group][dir],
                                    [name]: {...current[group][dir][name], canOpen},
                                },
                            },
                        }));
                    }
                }
            }
        }
        pingHandler.current = () => {
            check?.abort();
            check = new AbortController();
            void checkUrls(check.signal);
        };
        return () => {
            check?.abort();
            pingHandler.current = null;
        };
    }, [pingHandler]);

    useEffect(() => {
        const close = () => setContextMenu(null);
        document.addEventListener('click', close);
        return () => document.removeEventListener('click', close);
    }, []);

    const keyword = searchText.trim().toLowerCase();
    const currentFiles = Object.entries(files[selectedGroup]?.[selectedDir] ?? {})
        .filter(([name]) => name.toLowerCase().includes(keyword))
        .map(([name, entry]) => ({name, entry}))
        .sort((a, b) => {
            const folderOrder = Number(b.entry.type === 'folder') - Number(a.entry.type === 'folder');
            return folderOrder || a.name.localeCompare(b.name) * (sortAsc ? 1 : -1);
        });

    function groupDirsOf(group: string) {
        return Object.keys(files[group] ?? {});
    }

    function selectDir(group: string, dir: string) {
        setSelectedGroup(group);
        setSelectedDir(dir);
        selectFile(null);
        setSearchText('');
    }

    function toggleView() {
        setViewMode((current) => (current === 'grid' ? 'list' : 'grid'));
    }

    function toggleSort() {
        setSortAsc((current) => !current);
    }

    function share() {
        navigator.share?.({title: 'Mryan2005 的共享文件', url: window.location.href}).catch(() => undefined);
    }

    function openFile(entry: FileEntry) {
        if (entry.url) window.location.href = entry.url;
    }

    function showContextMenu(trigger: HTMLElement, name: string, entry: FileEntry, clientX: number, clientY: number) {
        selectFile(name);
        const rect = trigger.closest('.issue-window')?.getBoundingClientRect() ?? {
            left: 0,
            top: 0,
            width: window.innerWidth,
            height: window.innerHeight,
        };
        setContextMenu({
            x: Math.max(0, Math.min(clientX - rect.left, rect.width - 220)),
            y: Math.max(0, Math.min(clientY - rect.top, rect.height - 126)),
            entry,
            trigger,
        });
    }

    function openContextMenu(event: MouseEvent<HTMLButtonElement>, name: string, entry: FileEntry) {
        event.preventDefault();
        event.stopPropagation();
        showContextMenu(event.currentTarget, name, entry, event.clientX, event.clientY);
    }

    function menuOpen() {
        if (contextMenu) openFile(contextMenu.entry);
        setContextMenu(null);
    }

    function menuOpenNewTab() {
        if (contextMenu?.entry.url) window.open(contextMenu.entry.url, '_blank');
        setContextMenu(null);
    }

    function menuCopyLink() {
        if (contextMenu?.entry.url) navigator.clipboard?.writeText(contextMenu.entry.url).catch(() => undefined);
        contextMenu?.trigger.focus();
        setContextMenu(null);
    }

    const selectedEntry = currentFiles.find((file) => file.name === selectedFile);

    return (
        <div className="files-window">
            <h1 className="sr-only">Mryan2005 的共享文件与学习资料</h1>
            <noscript className="public-files">
                {Object.entries(fileslist).map(([group, dirs]) =>
                    Object.entries(dirs).map(([dir, entries]) => {
                        const links = Object.entries(entries).filter(([, file]) => !file.isPrivate && file.url);
                        return links.length ? (
                            <section key={group + '/' + dir}>
                                <h2>{group} · {dir}</h2>
                                <ul>
                                    {links.map(([name, file]) => <li key={name}><a href={file.url}>{name}</a></li>)}
                                </ul>
                            </section>
                        ) : null;
                    })
                )}
            </noscript>
            <GlassPanel aria-label="共享文件" className="issue-window finder-window">
                <header className="finder-titlebar">
                    <GlassSurface variant="trim" />
                    <div className="traffic-lights">
                        <span className="tl tl-red" title="关闭" />
                        <span className="tl tl-yellow" title="最小化" />
                        <span className="tl tl-green" title="缩放" />
                    </div>
                    <div className="titlebar-nav">
                        <GlassButton className="nav-btn" type="button" title="后退" disabled>
                            <svg
                                viewBox="0 0 16 16"
                                width="15"
                                height="15"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M10 3 5 8l5 5" />
                            </svg>
                        </GlassButton>
                        <GlassButton className="nav-btn" type="button" title="前进" disabled>
                            <svg
                                viewBox="0 0 16 16"
                                width="15"
                                height="15"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="m6 3 5 5-5 5" />
                            </svg>
                        </GlassButton>
                    </div>
                    <div className="finder-title">{selectedDir || '共享文件'}</div>
                    <div role="group" aria-label="文件操作" className="titlebar-tools">
                        <GlassButton className="tool-btn" type="button" title="视图切换" onClick={() => toggleView()}>
                            {viewMode === 'grid' ? (
                                <svg
                                    viewBox="0 0 16 16"
                                    width="15"
                                    height="15"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.4"
                                    strokeLinecap="round"
                                >
                                    <path d="M3 4h10M3 8h10M3 12h10" />
                                </svg>
                            ) : (
                                <svg
                                    viewBox="0 0 16 16"
                                    width="15"
                                    height="15"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.2"
                                >
                                    <rect x="2" y="2" width="5" height="5" rx="1" />
                                    <rect x="9" y="2" width="5" height="5" rx="1" />
                                    <rect x="2" y="9" width="5" height="5" rx="1" />
                                    <rect x="9" y="9" width="5" height="5" rx="1" />
                                </svg>
                            )}
                        </GlassButton>
                        <GlassButton className="tool-btn" type="button" title="排序" onClick={() => toggleSort()}>
                            <svg
                                viewBox="0 0 16 16"
                                width="15"
                                height="15"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M8 2.5v11" />
                                <path d="m4.5 6 3.5-3.5L11.5 6" />
                                <path d="m11.5 10-3.5 3.5L4.5 10" />
                            </svg>
                        </GlassButton>
                        <GlassButton className="tool-btn" type="button" title="分享" onClick={() => share()}>
                            <svg
                                viewBox="0 0 16 16"
                                width="15"
                                height="15"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <rect x="2.5" y="6.5" width="11" height="7" rx="1.5" />
                                <path d="M8 2.5v4" />
                                <path d="m5 4 3-3 3 3" />
                            </svg>
                        </GlassButton>
                        <GlassButton
                            className="tool-btn"
                            type="button"
                            title="更多操作"
                            disabled={!selectedEntry}
                            aria-expanded={Boolean(contextMenu && contextMenu.trigger.classList.contains('tool-btn'))}
                            aria-controls={contextMenu ? 'file-actions' : undefined}
                            onClick={(event) => {
                                event.stopPropagation();
                                if (!selectedEntry) return;
                                const trigger = event.currentTarget;
                                if (contextMenu?.trigger === trigger) {
                                    setContextMenu(null);
                                    return;
                                }
                                const {left, bottom} = trigger.getBoundingClientRect();
                                showContextMenu(trigger, selectedEntry.name, selectedEntry.entry, left, bottom);
                            }}
                        >
                            <svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor">
                                <circle cx="3.2" cy="8" r="1.1" />
                                <circle cx="8" cy="8" r="1.1" />
                                <circle cx="12.8" cy="8" r="1.1" />
                            </svg>
                        </GlassButton>
                        <GlassSearch value={searchText} onChange={setSearchText} />
                    </div>
                </header>
                <div className="finder-body">
                    <aside aria-label="文件目录" className="finder-sidebar">
                        <GlassSurface variant="trim" />
                        {groups.map((group) => (
                            <section key={group} className="sidebar-group">
                                <div className="sidebar-group-title">{group}</div>
                                {groupDirsOf(group).map((dir) => (
                                    <GlassButton
                                        type="button"
                                        aria-pressed={selectedGroup === group && selectedDir === dir}
                                        key={dir}
                                        className={(
                                            'sidebar-item' +
                                            (selectedGroup === group && selectedDir === dir ? ' active' : '')
                                        ).trim()}
                                        onClick={() => selectDir(group, dir)}
                                    >
                                        <svg
                                            viewBox="0 0 16 16"
                                            width="16"
                                            height="16"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.3"
                                            strokeLinejoin="round"
                                        >
                                            <path d="M1.5 4.5A1.5 1.5 0 0 1 3 3h3.2l1.8 2h5.5A1.5 1.5 0 0 1 15 6.5v5A1.5 1.5 0 0 1 13.5 13H3a1.5 1.5 0 0 1-1.5-1.5z" />
                                        </svg>
                                        <span>{dir}</span>
                                    </GlassButton>
                                ))}
                            </section>
                        ))}
                    </aside>
                    <section aria-label="目录内容" className="finder-content">
                        <GlassSurface variant="trim" />
                        {viewMode === 'grid' ? (
                            <>
                                <div className="finder-grid">
                                    {currentFiles.map((file) => (
                                        <GlassButton
                                            key={file.name}
                                            className={(
                                                'file-item' + (selectedFile === file.name ? ' selected' : '')
                                            ).trim()}
                                            title={'创建于 ' + file.entry.create_date}
                                            aria-pressed={selectedFile === file.name}
                                            onClick={(event) => {
                                                selectFile(file.name);
                                                if (event.detail === 0) openFile(file.entry);
                                            }}
                                            onKeyDown={(event) => {
                                                if (
                                                    event.key !== 'ContextMenu' &&
                                                    !(event.shiftKey && event.key === 'F10')
                                                )
                                                    return;
                                                event.preventDefault();
                                                const {left, bottom} = event.currentTarget.getBoundingClientRect();
                                                showContextMenu(
                                                    event.currentTarget,
                                                    file.name,
                                                    file.entry,
                                                    left,
                                                    bottom,
                                                );
                                            }}
                                            onDoubleClick={() => openFile(file.entry)}
                                            onContextMenu={(event) => openContextMenu(event, file.name, file.entry)}
                                        >
                                            <span className="file-icon">
                                                {file.entry.type === 'folder' ? (
                                                    <svg viewBox="0 0 48 44" width="46" height="42">
                                                        <path
                                                            d="M5 10c0-1.7 1.3-3 3-3h11l4 4h17c1.7 0 3 1.3 3 3v22c0 1.7-1.3 3-3 3H8c-1.7 0-3-1.3-3-3z"
                                                            fill="#5fa8e0"
                                                        />
                                                        <path
                                                            d="M5 12c0-1.7 1.3-3 3-3h11l4 4h17c1.7 0 3 1.3 3 3v1H5z"
                                                            fill="#8cc8f2"
                                                        />
                                                    </svg>
                                                ) : file.entry.type === 'pdf' ? (
                                                    <svg viewBox="0 0 40 48" width="40" height="48">
                                                        <path
                                                            d="M8 2h16l10 10v32c0 1.7-1.3 3-3 3H8c-1.7 0-3-1.3-3-3V5c0-1.7 1.3-3 3-3z"
                                                            fill="#fff"
                                                            stroke="rgba(0,0,0,.12)"
                                                        />
                                                        <path
                                                            d="M24 2l10 10H25c-.6 0-1-.4-1-1z"
                                                            fill="rgba(0,0,0,.07)"
                                                        />
                                                        <rect
                                                            x="9"
                                                            y="20"
                                                            width="22"
                                                            height="2"
                                                            rx="1"
                                                            fill="#ff3b30"
                                                        />
                                                        <rect
                                                            x="9"
                                                            y="26"
                                                            width="22"
                                                            height="2"
                                                            rx="1"
                                                            fill="#ff3b30"
                                                        />
                                                        <rect
                                                            x="9"
                                                            y="32"
                                                            width="14"
                                                            height="2"
                                                            rx="1"
                                                            fill="#ff3b30"
                                                        />
                                                    </svg>
                                                ) : file.entry.type === 'code' ? (
                                                    <svg viewBox="0 0 40 48" width="40" height="48">
                                                        <path
                                                            d="M8 2h16l10 10v32c0 1.7-1.3 3-3 3H8c-1.7 0-3-1.3-3-3V5c0-1.7 1.3-3 3-3z"
                                                            fill="#fff"
                                                            stroke="rgba(0,0,0,.12)"
                                                        />
                                                        <path
                                                            d="M17 22l-5 5 5 5"
                                                            fill="none"
                                                            stroke="#007aff"
                                                            strokeWidth="2.5"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                        />
                                                        <path
                                                            d="M23 22l5 5-5 5"
                                                            fill="none"
                                                            stroke="#007aff"
                                                            strokeWidth="2.5"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                        />
                                                    </svg>
                                                ) : file.entry.type === 'dataset' ? (
                                                    <svg viewBox="0 0 40 48" width="40" height="48">
                                                        <path
                                                            d="M8 2h16l10 10v32c0 1.7-1.3 3-3 3H8c-1.7 0-3-1.3-3-3V5c0-1.7 1.3-3 3-3z"
                                                            fill="#fff"
                                                            stroke="rgba(0,0,0,.12)"
                                                        />
                                                        <ellipse cx="20" cy="23" rx="9" ry="4" fill="#30d158" />
                                                        <path d="M11 23v10c0 5 18 5 18 0V23" fill="#30d158" />
                                                        <ellipse cx="20" cy="33" rx="9" ry="4" fill="#28a745" />
                                                    </svg>
                                                ) : file.entry.type === 'model' ? (
                                                    <svg viewBox="0 0 40 48" width="40" height="48">
                                                        <path
                                                            d="M8 2h16l10 10v32c0 1.7-1.3 3-3 3H8c-1.7 0-3-1.3-3-3V5c0-1.7 1.3-3 3-3z"
                                                            fill="#fff"
                                                            stroke="rgba(0,0,0,.12)"
                                                        />
                                                        <circle cx="20" cy="27" r="9" fill="#ff9f0a" />
                                                        <circle cx="20" cy="21" r="2" fill="#fff" />
                                                        <circle cx="14" cy="27" r="2" fill="#fff" />
                                                        <circle cx="26" cy="27" r="2" fill="#fff" />
                                                        <circle cx="20" cy="33" r="2" fill="#fff" />
                                                        <path
                                                            d="M20 21L14 27M20 21L26 27M14 27L20 33M26 27L20 33"
                                                            stroke="#fff"
                                                            strokeWidth="1.5"
                                                        />
                                                    </svg>
                                                ) : file.entry.type === 'keynote' || file.entry.type === 'ppt' ? (
                                                    <svg viewBox="0 0 40 48" width="40" height="48">
                                                        <path
                                                            d="M8 2h16l10 10v32c0 1.7-1.3 3-3 3H8c-1.7 0-3-1.3-3-3V5c0-1.7 1.3-3 3-3z"
                                                            fill="#fff"
                                                            stroke="rgba(0,0,0,.12)"
                                                        />
                                                        <path
                                                            d="M24 2l10 10H25c-.6 0-1-.4-1-1z"
                                                            fill="rgba(0,0,0,.07)"
                                                        />
                                                        <rect
                                                            x="10"
                                                            y="19"
                                                            width="20"
                                                            height="15"
                                                            rx="3"
                                                            fill="#ff453a"
                                                        />
                                                        <rect x="14" y="22" width="12" height="7" rx="1" fill="#fff" />
                                                    </svg>
                                                ) : file.entry.type === 'pages' || file.entry.type === 'word' ? (
                                                    <svg viewBox="0 0 40 48" width="40" height="48">
                                                        <path
                                                            d="M8 2h16l10 10v32c0 1.7-1.3 3-3 3H8c-1.7 0-3-1.3-3-3V5c0-1.7 1.3-3 3-3z"
                                                            fill="#fff"
                                                            stroke="rgba(0,0,0,.12)"
                                                        />
                                                        <path
                                                            d="M24 2l10 10H25c-.6 0-1-.4-1-1z"
                                                            fill="rgba(0,0,0,.07)"
                                                        />
                                                        <rect
                                                            x="10"
                                                            y="19"
                                                            width="20"
                                                            height="15"
                                                            rx="3"
                                                            fill="#0a84ff"
                                                        />
                                                        <path
                                                            d="M15 24h10M15 28h10M15 32h7"
                                                            stroke="#fff"
                                                            strokeWidth="1.5"
                                                            strokeLinecap="round"
                                                        />
                                                    </svg>
                                                ) : file.entry.type === 'numbers' || file.entry.type === 'excel' ? (
                                                    <svg viewBox="0 0 40 48" width="40" height="48">
                                                        <path
                                                            d="M8 2h16l10 10v32c0 1.7-1.3 3-3 3H8c-1.7 0-3-1.3-3-3V5c0-1.7 1.3-3 3-3z"
                                                            fill="#fff"
                                                            stroke="rgba(0,0,0,.12)"
                                                        />
                                                        <path
                                                            d="M24 2l10 10H25c-.6 0-1-.4-1-1z"
                                                            fill="rgba(0,0,0,.07)"
                                                        />
                                                        <rect
                                                            x="10"
                                                            y="19"
                                                            width="20"
                                                            height="15"
                                                            rx="3"
                                                            fill="#30d158"
                                                        />
                                                        <path
                                                            d="M14 24h12M14 28h12M14 32h12M20 21v13"
                                                            stroke="#fff"
                                                            strokeWidth="1.5"
                                                        />
                                                    </svg>
                                                ) : (
                                                    <svg viewBox="0 0 40 48" width="40" height="48">
                                                        <path
                                                            d="M8 2h16l10 10v32c0 1.7-1.3 3-3 3H8c-1.7 0-3-1.3-3-3V5c0-1.7 1.3-3 3-3z"
                                                            fill="#fff"
                                                            stroke="rgba(0,0,0,.12)"
                                                        />
                                                    </svg>
                                                )}

                                                {file.entry.isPrivate ? (
                                                    <span className="lock-badge" title="私有">
                                                        <svg
                                                            viewBox="0 0 16 16"
                                                            width="9"
                                                            height="9"
                                                            fill="currentColor"
                                                        >
                                                            <path d="M5 6.5V5a3 3 0 0 1 6 0v1.5h.8a1.2 1.2 0 0 1 1.2 1.2v4.6a1.2 1.2 0 0 1-1.2 1.2H4.2a1.2 1.2 0 0 1-1.2-1.2V8.2A1.2 1.2 0 0 1 4.2 7z" />
                                                        </svg>
                                                    </span>
                                                ) : null}

                                                <span
                                                    className={(
                                                        'status-dot' +
                                                        (file.entry.canOpen ? ' open' : '') +
                                                        (!file.entry.canOpen ? ' closed' : '')
                                                    ).trim()}
                                                    title={file.entry.canOpen ? '可以打开' : '当前不可打开'}
                                                />
                                            </span>
                                            <span className="file-name">{file.name}</span>
                                        </GlassButton>
                                    ))}
                                </div>
                                {!currentFiles.length ? <div className="finder-empty">没有匹配的项目</div> : null}
                            </>
                        ) : (
                            <>
                                <div className="finder-list">
                                    <div className="list-header">
                                        <GlassSurface variant="trim" />
                                        <span>名称</span>
                                        <span>修改日期</span>
                                        <span>状态</span>
                                    </div>
                                    {currentFiles.map((file) => (
                                        <GlassButton
                                            key={file.name}
                                            className={(
                                                'list-row' + (selectedFile === file.name ? ' selected' : '')
                                            ).trim()}
                                            aria-pressed={selectedFile === file.name}
                                            onClick={(event) => {
                                                selectFile(file.name);
                                                if (event.detail === 0) openFile(file.entry);
                                            }}
                                            onKeyDown={(event) => {
                                                if (
                                                    event.key !== 'ContextMenu' &&
                                                    !(event.shiftKey && event.key === 'F10')
                                                )
                                                    return;
                                                event.preventDefault();
                                                const {left, bottom} = event.currentTarget.getBoundingClientRect();
                                                showContextMenu(
                                                    event.currentTarget,
                                                    file.name,
                                                    file.entry,
                                                    left,
                                                    bottom,
                                                );
                                            }}
                                            onDoubleClick={() => openFile(file.entry)}
                                            onContextMenu={(event) => openContextMenu(event, file.name, file.entry)}
                                        >
                                            <span className="file-cell">
                                                {file.entry.type === 'folder' ? (
                                                    <svg
                                                        viewBox="0 0 16 16"
                                                        width="16"
                                                        height="16"
                                                        fill="none"
                                                        stroke="#5fa8e0"
                                                        strokeWidth="1.3"
                                                        strokeLinejoin="round"
                                                    >
                                                        <path d="M1.5 4.5A1.5 1.5 0 0 1 3 3h3.2l1.8 2h5.5A1.5 1.5 0 0 1 15 6.5v5A1.5 1.5 0 0 1 13.5 13H3a1.5 1.5 0 0 1-1.5-1.5z" />
                                                    </svg>
                                                ) : file.entry.type === 'pdf' ? (
                                                    <svg
                                                        viewBox="0 0 16 16"
                                                        width="16"
                                                        height="16"
                                                        fill="none"
                                                        stroke="#f2413b"
                                                        strokeWidth="1.3"
                                                        strokeLinejoin="round"
                                                    >
                                                        <path d="M4 1.5h5.5L13 5v9.5H4z" />
                                                        <path d="M9.5 1.5V5H13" />
                                                    </svg>
                                                ) : (
                                                    <svg
                                                        viewBox="0 0 16 16"
                                                        width="16"
                                                        height="16"
                                                        fill="none"
                                                        stroke="#86868b"
                                                        strokeWidth="1.3"
                                                        strokeLinejoin="round"
                                                    >
                                                        <path d="M4 1.5h5.5L13 5v9.5H4z" />
                                                        <path d="M9.5 1.5V5H13" />
                                                    </svg>
                                                )}

                                                <span className="name-text">{file.name}</span>
                                            </span>
                                            <span className="date-text">{file.entry.create_date}</span>
                                            <span className="state-text">
                                                {file.entry.canOpen ? '可以打开' : '不可打开'}
                                                {file.entry.isPrivate ? ' · 私有' : ''}
                                            </span>
                                        </GlassButton>
                                    ))}
                                </div>
                                {!currentFiles.length ? <div className="finder-empty">没有匹配的项目</div> : null}
                            </>
                        )}
                    </section>
                </div>
                <footer role="status" className="finder-statusbar">
                    <GlassSurface variant="trim" />
                    <span>
                        {currentFiles.length}
                        {' 个项目'}
                    </span>
                    <span>{selectedFile ? '已选择「' + selectedFile + '」' : ''}</span>
                </footer>
                {menu ? (
                    <GlassMenu
                        hidden={!contextMenu}
                        id="file-actions"
                        className="context-menu"
                        aria-label="文件菜单"
                        style={{left: menu.x, top: menu.y}}
                        onKeyDown={(event) => {
                            if (event.key !== 'Escape') return;
                            event.stopPropagation();
                            menu.trigger.focus();
                            setContextMenu(null);
                        }}
                    >
                        <GlassButton className="context-menu-item" autoFocus onClick={menuOpen}>
                            打开
                        </GlassButton>
                        <GlassButton className="context-menu-item" onClick={menuOpenNewTab}>
                            在新标签页中打开
                        </GlassButton>
                        <GlassButton className="context-menu-item" onClick={menuCopyLink}>
                            复制链接
                        </GlassButton>
                        <div className="context-menu-separator" />
                        <div className="context-menu-item disabled">
                            {menu.entry.canOpen ? '可以打开' : '当前不可打开'}
                        </div>
                    </GlassMenu>
                ) : null}
            </GlassPanel>
        </div>
    );
}

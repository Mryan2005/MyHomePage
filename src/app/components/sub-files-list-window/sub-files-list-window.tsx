import type {FileStatus} from '../../../file-status';
import {GlassSurface} from '../glass-surface/glass-surface';
import {useRetained} from '../controls/glass-spring';
import {GlassButton, GlassMenu, GlassPanel, GlassSearch} from '../controls/glass-controls';
import {useNavigate} from 'react-router-dom';
import {useEffect, useState, type CSSProperties, type MouseEvent} from 'react';
import {fileslist} from '../../data/files';
import type {FileEntry} from '../../interfaces/File';
import {useSite} from '../../services/site-state';
import './sub-files-list-window.scss';

const paths = {
    sidebar: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM9 4v16',
    folder: 'M2 7a2 2 0 0 1 2-2h5l2.5 2.5H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2ZM2 10h20',
    back: 'm15 5-7 7 7 7', forward: 'm9 5 7 7-7 7',
    list: 'M4 6h.4M4 12h.4M4 18h.4M9 6h11M9 12h11M9 18h11',
    grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    ascending: 'M3 6h10M3 12h7M3 18h4M17 19V5m-4 4 4-4 4 4',
    descending: 'M3 6h10M3 12h7M3 18h4M17 5v14m-4-4 4 4 4-4',
    share: 'M8 9H5a1 1 0 0 0-1 1v10h16V10a1 1 0 0 0-1-1h-3M12 14V2M8 6l4-4 4 4',
    more: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8 12h.1M12 12h.1M16 12h.1',
    newTab: 'M11 4H4v16h16v-7M14 4h6v6M20 4l-9 9',
    open: 'M3 18V5h6l2 2h8v3M3 19l4-8h15l-4 8z',
    copy: 'M9 9h11v12H9zM5 16H3V3h12v2',
    lock: 'M6 10h12v10H6zM8 10V7a4 4 0 0 1 8 0v3',
};

function Icon({name}: {name: keyof typeof paths}) {
    return <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none"
        stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d={paths[name]} />
    </svg>;
}

const formats: Record<string, string> = {
    word: 'DOC', pages: 'DOC', pdf: 'PDF', dataset: 'DATA', code: '</>', model: 'ML',
    keynote: 'KEY', ppt: 'PPT', numbers: 'XLS', excel: 'XLS',
};

function FileIcon({entry, status}: {entry: FileEntry; status: {open?: boolean | null; label: string}}) {
    return (
        <span className="file-icon" data-type={entry.type} aria-hidden="true">
            {entry.type === 'folder' ? <Icon name="folder" /> : (
                <span className="paper"><span>{formats[entry.type] || 'FILE'}</span></span>
            )}
            {entry.isPrivate && <span className="lock-badge" title="私有"><Icon name="lock" /></span>}
            <span className="status-dot" data-open={status.open} title={status.label} />
        </span>
    );
}

interface ContextMenu {
    x: number;
    y: number;
    entry: FileEntry;
    trigger: HTMLElement;
}

export function Files() {
    const {pingHandler} = useSite();
    const [checks, setChecks] = useState<FileStatus>({});
    const groups = Object.keys(fileslist);
    const navigate = useNavigate();
    const [history, setHistory] = useState([{group: groups[0], dir: Object.keys(fileslist[groups[0]] ?? {})[0]}]);
    const [cursor, setCursor] = useState(0);
    const {group: selectedGroup, dir: selectedDir} = history[cursor];
    const [sidebar, setSidebar] = useState<boolean>();
    const [minimized, setMinimized] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [feedback, setFeedback] = useState('');
    const [selectedFile, selectFile] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [iconSize, setIconSize] = useState(64);
    const [sortAsc, setSortAsc] = useState(true);
    const [searchText, setSearchText] = useState('');
    const [contextMenu, setContextMenu] = useState<ContextMenu | null>(null);
    const menu = useRetained(contextMenu);

    useEffect(() => {
        const controller = new AbortController();
        let pending = false;
        async function refresh() {
            if (pending) return;
            pending = true;
            try {
                const response = await fetch('/api/file-status', {signal: controller.signal});
                if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return;
                const result: FileStatus = await response.json();
                if (!controller.signal.aborted) setChecks(result);
            } catch {
                // Offline or static-only preview: retain the last known catalog state.
            } finally {
                pending = false;
            }
        }
        pingHandler.current = refresh;
        void refresh();
        return () => {
            controller.abort();
            pingHandler.current = null;
        };
    }, [pingHandler]);

    function availability(entry: FileEntry) {
        const key = entry.url.split('#')[0];
        if (entry.isPrivate || !Object.hasOwn(checks, key)) {
            return {open: entry.canOpen, label: entry.canOpen ? '可以打开' : '不可打开'};
        }
        const open = checks[key];
        return {open, label: open === null ? '未确认' : open ? '链接可达' : '链接失效'};
    }

    useEffect(() => {
        const close = () => setContextMenu(null);
        const escape = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !contextMenu) setSidebar(undefined);
        };
        document.addEventListener('click', close);
        window.addEventListener('resize', close);
        document.addEventListener('keydown', escape);
        return () => {
            document.removeEventListener('click', close);
            window.removeEventListener('resize', close);
            document.removeEventListener('keydown', escape);
        };
    }, [contextMenu]);

    useEffect(() => {
        if (!feedback) return;
        const timeout = setTimeout(() => setFeedback(''), 2400);
        return () => clearTimeout(timeout);
    }, [feedback]);

    const keyword = searchText.trim().toLowerCase();
    const currentFiles = Object.entries(fileslist[selectedGroup]?.[selectedDir] ?? {})
        .filter(([name]) => name.toLowerCase().includes(keyword))
        .map(([name, entry]) => ({name, entry, status: availability(entry)}))
        .sort((a, b) => {
            const folderOrder = Number(b.entry.type === 'folder') - Number(a.entry.type === 'folder');
            return folderOrder || a.name.localeCompare(b.name) * (sortAsc ? 1 : -1);
        });

    function groupDirsOf(group: string) {
        return Object.keys(fileslist[group] ?? {});
    }

    function selectDir(group: string, dir: string) {
        if (group !== selectedGroup || dir !== selectedDir) {
            setHistory([...history.slice(0, cursor + 1), {group, dir}]);
            visit(cursor + 1);
        }
        if (window.innerWidth <= 760) setSidebar(false);
    }

    function visit(index: number) {
        setCursor(index);
        selectFile(null);
        setSearchText('');
    }

    function toggleView() {
        setViewMode((current) => (current === 'grid' ? 'list' : 'grid'));
    }

    function toggleSort() {
        setSortAsc((current) => !current);
    }

    async function copy(url: string) {
        try {
            await navigator.clipboard.writeText(url);
            setFeedback('链接已复制');
        } catch {
            setFeedback('无法写入剪贴板');
        }
    }

    function share() {
        if (!navigator.share) return copy(window.location.href);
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
            x: Math.max(8, Math.min(clientX - rect.left, rect.width - 228)),
            y: Math.max(8, Math.min(clientY - rect.top, rect.height - 174)),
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
        if (contextMenu?.entry.url) void copy(contextMenu.entry.url);
        contextMenu?.trigger.focus();
        setContextMenu(null);
    }

    const selectedEntry = currentFiles.find((file) => file.name === selectedFile);

    return (
        <div className="files-window" data-expanded={expanded} data-sidebar={sidebar}>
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
            {minimized && (
                <GlassButton className="restore-finder" onClick={() => setMinimized(false)}>
                    <Icon name="folder" /> 恢复访达 · {selectedDir}
                </GlassButton>
            )}
            <GlassPanel aria-label="共享文件" className="issue-window finder-window" hidden={minimized}>
                <div className="window-actions">
                    <div className="traffic-lights">
                        <button aria-label="关闭并返回主页" title="关闭并返回主页" onClick={() => navigate('/home')}>×</button>
                        <button aria-label="最小化" title="最小化" onClick={() => setMinimized(true)}>−</button>
                        <button aria-label="缩放" title="缩放" aria-pressed={expanded} onClick={() => setExpanded(!expanded)}>↗</button>
                    </div>
                    <button className="sidebar-toggle" title="切换侧边栏" aria-label="切换侧边栏" aria-controls="finder-folders"
                        onClick={() => setSidebar(!(sidebar ?? (window.innerWidth > 760)))}>
                        <Icon name="sidebar" />
                    </button>
                </div>
                <aside aria-label="文件目录" className="finder-sidebar" id="finder-folders">
                    <GlassSurface />
                    <div className="folder-scroll">
                        {groups.map(group => (
                            <section key={group} className="sidebar-group">
                                <h2>{group}</h2>
                                {groupDirsOf(group).map(dir => (
                                    <button key={dir} className="sidebar-item" aria-pressed={selectedGroup === group && selectedDir === dir}
                                        onClick={() => selectDir(group, dir)}>
                                        <Icon name="folder" /> <span>{dir}</span>
                                    </button>
                                ))}
                            </section>
                        ))}
                    </div>
                </aside>
                <button className="sidebar-dismiss" aria-label="收起侧边栏" onClick={() => setSidebar(false)} />
                <header className="finder-titlebar">
                    <div className="tool-group">
                        <GlassSurface variant="trim" />
                        <button title="后退" disabled={!cursor} onClick={() => visit(cursor - 1)}><Icon name="back" /></button>
                        <button title="前进" disabled={cursor === history.length - 1} onClick={() => visit(cursor + 1)}><Icon name="forward" /></button>
                    </div>
                    <h2 title={selectedDir}>{selectedDir || '共享文件'}</h2>
                    <div className="tool-group">
                        <GlassSurface variant="trim" />
                        <button title="视图切换" aria-label={viewMode === 'grid' ? '切换到列表' : '切换到图标'} onClick={toggleView}>
                            <Icon name={viewMode === 'grid' ? 'list' : 'grid'} />
                        </button>
                        <button title="排序" aria-label={sortAsc ? '按名称降序' : '按名称升序'} onClick={toggleSort}>
                            <Icon name={sortAsc ? 'ascending' : 'descending'} />
                        </button>
                    </div>
                    <div role="group" aria-label="文件操作" className="tool-group">
                        <GlassSurface variant="trim" />
                        <button title="分享" onClick={share}><Icon name="share" /></button>
                        <button
                            className="tool-btn"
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
                            <Icon name="more" />
                        </button>
                    </div>
                    <GlassSearch value={searchText} onChange={text => { setSearchText(text); selectFile(null); }} />
                </header>
                <section aria-label="目录内容" className="finder-content" key={cursor}
                    onClick={event => { if (!(event.target as Element).closest('button')) selectFile(null); }}>
                    {viewMode === 'list' && (
                        <div className="list-header">
                            <span>名称</span><span>创建日期</span><span>状态</span>
                        </div>
                    )}
                    <div style={{'--icon-size': iconSize + 'px'} as CSSProperties} className={viewMode === 'grid' ? 'finder-grid' : 'finder-list'}>
                        {currentFiles.map(({name, entry, status}) => (
                            <button key={name} className={viewMode === 'grid' ? 'file-item' : 'list-row'}
                                title={name + ' · 创建于 ' + entry.create_date}
                                aria-pressed={selectedFile === name}
                                onClick={event => {
                                    selectFile(name);
                                    if (event.detail === 0) openFile(entry);
                                }}
                                onKeyDown={event => {
                                    if (event.key !== 'ContextMenu' && !(event.shiftKey && event.key === 'F10')) return;
                                    event.preventDefault();
                                    const {left, bottom} = event.currentTarget.getBoundingClientRect();
                                    showContextMenu(event.currentTarget, name, entry, left, bottom);
                                }}
                                onDoubleClick={() => openFile(entry)}
                                onContextMenu={event => openContextMenu(event, name, entry)}>
                                <span className="file-cell">
                                    <FileIcon entry={entry} status={status} />
                                    <span className="file-name">{name}</span>
                                </span>
                                {viewMode === 'list' && <>
                                    <span>{entry.create_date}</span>
                                    <span>{status.label}{entry.isPrivate && ' · 私有'}</span>
                                </>}
                            </button>
                        ))}
                    </div>
                    {!currentFiles.length && <div className="finder-empty">没有匹配的项目</div>}
                </section>
                <footer role="status" className="finder-statusbar">
                    <span>{feedback || (selectedEntry ? '已选择 1 个项目，共 ' : '') + currentFiles.length + ' 个项目'}</span>
                    <input type="range" aria-label="图标大小" min="48" max="96" step="4" value={iconSize}
                        hidden={viewMode !== 'grid'} onChange={event => setIconSize(event.currentTarget.valueAsNumber)} />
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
                        <GlassButton lens={false} className="context-menu-item" autoFocus onClick={menuOpen}>
                            <Icon name="open" /> 打开
                        </GlassButton>
                        <GlassButton lens={false} className="context-menu-item" onClick={menuOpenNewTab}>
                            <Icon name="newTab" /> 在新标签页中打开
                        </GlassButton>
                        <GlassButton lens={false} className="context-menu-item" onClick={menuCopyLink}>
                            <Icon name="copy" /> 复制链接
                        </GlassButton>
                        <div className="context-menu-separator" />
                        <div className="context-menu-item disabled">
                            <span className="status-dot" data-open={availability(menu.entry).open} />
                            {availability(menu.entry).label}
                        </div>
                    </GlassMenu>
                ) : null}
            </GlassPanel>
        </div>
    );
}

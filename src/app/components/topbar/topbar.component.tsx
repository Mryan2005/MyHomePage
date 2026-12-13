import {GlassButton, GlassDialog, GlassLink, GlassMenu} from '../controls/glass-controls';
import {useEffect, useRef, useState, type MouseEvent, type ReactNode} from 'react';
import {Link, useLocation} from 'react-router-dom';
import {useSite} from '../../services/site-state';
import {pages} from '../../config/pages';
import {closeOnDialogBackdrop} from '../dialog';
import {useIsoLayoutEffect, useRetained} from '../controls/glass-spring';
import {GlassSurface} from '../glass-surface/glass-surface';
import {HomeNotification} from './home-notification';
import {Roadmap} from '../roadmap/roadmap';
import {Wanderlist} from '../wanderlist/wanderlist';
import './topbar.component.scss';

interface AboutPage {
    title: string;
    body: ReactNode;
}

const aboutPages: Record<string, AboutPage> = {
    home: {
        title: '关于本站',
        body: (
            <>
                <p>
                    这是 <b>Mryan2005</b> 的个人主页，展示作品、旅行足迹、任务进展、文件分享和联系方式。
                </p>
                <p>本站使用 React 构建，设计风格致敬 Apple 的简洁美学。</p>
            </>
        ),
    },
    works: {
        title: '关于 Works',
        body: (
            <>
                <p>这里列出了我的开源项目和个人作品。</p>
                <p>
                    每项标注了 <b>Public Repo</b>（公开仓库）或 <b>Private Repo</b>（私有仓库），点击可跳转到对应链接。
                </p>
            </>
        ),
    },
    travel: {
        title: '关于 Travel',
        body: (
            <>
                <p>这里嵌入了一张交互式地图，记录我去过的地方。</p>
                <p>
                    数据来自 <b>Where Have I Been</b> 项目，展示我的旅行足迹。
                </p>
            </>
        ),
    },
    now: {
        title: '关于 Now',
        body: (
            <p>
                这是一个 Now 页面，灵感来自{' '}
                <GlassLink href="https://nownownow.com" target="_blank" rel="noreferrer">
                    nownownow.com
                </GlassLink>
                ，描述我最新的关注点和近况。
            </p>
        ),
    },
    files: {
        title: '关于 Files',
        body: (
            <>
                <p>这里列出了我分享的文件和云端文档链接。</p>
                <p>
                    每项标注了 <b>Can Open</b>（可访问）或 <b>Cannot Open</b>（暂不可访问）的状态。
                </p>
            </>
        ),
    },
    contact: {
        title: '关于 Contact',
        body: (
            <>
                <p>这里列出了联系我的各种方式。</p>
                <p>
                    每项标注了 <b>Valid</b>（有效）或 <b>Not Valid</b>（暂不可用），点击可跳转到对应链接。
                </p>
            </>
        ),
    },
};

export function Topbar() {
    const {pathname, search, hash} = useLocation();
    const {
        showPause,
        setShowPause,
        showDone,
        setShowDone,
        showProgress,
        setShowProgress,
        setShowRheostat,
        pingHandler,
    } = useSite();
    const navRef = useRef<HTMLElement>(null);
    const dropRef = useRef<HTMLSpanElement>(null);
    const pointerFrame = useRef(0);
    const pointerX = useRef<number | null>(null);
    const [drop, setDrop] = useState<{left: number; width: number}>();
    const [showHelpMenu, setShowHelpMenu] = useState(false);
    const [about, setAbout] = useState<AboutPage>();
    const [wanderlistOpen, setWanderlistOpen] = useState(false);
    const displayedAbout = useRetained(about ?? null);
    const renderHelp = useRetained(showHelpMenu || null);
    const renderWanderlist = useRetained(wanderlistOpen || null);
    const roadmapDialog = useRef<HTMLDialogElement>(null);
    const aboutDialog = useRef<HTMLDialogElement>(null);
    const helpButton = useRef<HTMLButtonElement>(null);

    const currentPage = pathname.split('/')[1] || 'home';
    const isTaskPage = currentPage === 'now';
    const isTravelPage = currentPage === 'travel';
    const isFilesPage = currentPage === 'files';

    useIsoLayoutEffect(() => {
        const nav = navRef.current;
        if (!nav) return;
        const target = nav.querySelector<HTMLElement>('[aria-current="page"]');
        if (!target) return;
        const measure = () => setDrop({left: target.offsetLeft, width: target.offsetWidth});
        measure();
        if (typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver(measure);
        observer.observe(nav);
        nav.querySelectorAll('.barItemBox').forEach(item => observer.observe(item));
        return () => observer.disconnect();
    }, [currentPage]);

    useEffect(() => {
        if (!isTaskPage && roadmapDialog.current?.open) roadmapDialog.current.close();
        if (!isTaskPage) setShowRheostat(false);
        if (!isTravelPage) setWanderlistOpen(false);
    }, [isTaskPage, isTravelPage, setShowRheostat]);

    useEffect(() => {
        if (about && !aboutDialog.current?.open) aboutDialog.current?.showModal();
    }, [about]);

    useEffect(() => {
        const close = () => setShowHelpMenu(false);
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key !== 'Escape' || !showHelpMenu) return;
            close();
            helpButton.current?.focus();
        };
        document.addEventListener('click', close);
        document.addEventListener('keydown', closeOnEscape);
        return () => {
            document.removeEventListener('click', close);
            document.removeEventListener('keydown', closeOnEscape);
        };
    }, [showHelpMenu]);

    useEffect(() => () => cancelAnimationFrame(pointerFrame.current), []);

    function positionDrop() {
        if (pointerFrame.current || pointerX.current === null) return;
        pointerFrame.current = requestAnimationFrame(() => {
            pointerFrame.current = 0;
            const nav = navRef.current;
            if (!nav || pointerX.current === null) return;
            const x = pointerX.current - nav.getBoundingClientRect().left + nav.scrollLeft;
            dropRef.current?.style.setProperty('--nav-pointer-x', `${x}px`);
            if (!nav.dataset.hovering) nav.dataset.hovering = 'true';
        });
    }

    function releaseDrop() {
        pointerX.current = null;
        cancelAnimationFrame(pointerFrame.current);
        pointerFrame.current = 0;
        dropRef.current?.style.removeProperty('--nav-pointer-x');
        if (navRef.current) delete navRef.current.dataset.hovering;
    }

    function onPageClick(event: MouseEvent<HTMLAnchorElement>) {
        setShowHelpMenu(false);
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        if (pathname + search + hash === event.currentTarget.getAttribute('href')) event.preventDefault();
    }

    function onPingClick(event: MouseEvent) {
        event.stopPropagation();
        pingHandler.current?.();
    }

    function onProgressClick(event: MouseEvent) {
        event.stopPropagation();
        setShowProgress((visible) => !visible);
    }

    function toggleShowPause(event: MouseEvent) {
        event.stopPropagation();
        setShowPause((visible) => !visible);
    }

    function toggleShowDone(event: MouseEvent) {
        event.stopPropagation();
        setShowDone((visible) => !visible);
    }

    function toggleHelpMenu(event: MouseEvent) {
        event.stopPropagation();
        setShowHelpMenu((visible) => !visible);
    }

    function openWanderlist() {
        setShowHelpMenu(false);
        setWanderlistOpen(true);
    }

    function openRoadmapModal() {
        setShowHelpMenu(false);
        roadmapDialog.current?.showModal();
    }

    function closeAboutModal() {
        aboutDialog.current?.close();
    }

    const helpMenuItems = [
        {
            label: currentPage === 'home' ? '关于本站' : '关于',
            action: () => {
                setShowHelpMenu(false);
                setAbout(aboutPages[currentPage] ?? aboutPages.home);
            },
        },
    ];
    if (isTaskPage)
        helpMenuItems.push(
            {
                label: 'My NowNowNow profile',
                action: () => {
                    window.open('https://nownownow.com/p/OPSc', '_blank');
                },
            },
            {
                label: 'Discussions',
                action: () => {
                    window.open('https://github.com/Mryan2005/MyHomePage/discussions', '_blank');
                },
            },
        );

    return (
        <div className="topbar" data-nosnippet="">
            <header id="topbar">
                <div className="bar-surface">
                    <GlassSurface />
                </div>
                <nav
                    className="bar-content"
                    aria-label="Main navigation"
                    ref={navRef}
                    onPointerMove={(event) => {
                        if (event.pointerType !== 'mouse') return;
                        pointerX.current = event.clientX;
                        positionDrop();
                    }}
                    onScroll={positionDrop}
                    onPointerLeave={releaseDrop}
                    onPointerCancel={releaseDrop}
                    onKeyDown={releaseDrop}
                    onFocus={(event) => {
                        if (event.target.matches(":focus-visible")) releaseDrop();
                    }}
                >
                    <span
                        ref={dropRef}
                        className="nav-drop"
                        aria-hidden="true"
                        hidden={!drop}
                        style={drop && {width: drop.width, transform: `translateX(calc(var(--nav-pointer-x, ${drop.left + drop.width / 2}px) - 50%))`}}
                    >
                        <GlassSurface variant="lens" />
                    </span>
                    {pages.map((page) => (
                        <Link
                            key={page.path}
                            className="glass-action barItemBox"
                            to={'/' + page.path}
                            id={page.id}
                            aria-current={currentPage === page.path ? 'page' : undefined}
                            onClick={onPageClick}
                        >
                            <span className={page.path === 'home' ? 'bar_title bar_p' : 'bar_p'}>{page.label}</span>
                        </Link>
                    ))}
                    <GlassButton lens={false}
                        className={showHelpMenu ? 'barItemBox help-button menu-open' : 'barItemBox help-button'}
                        type="button"
                        id="barHelpBox"
                        ref={helpButton}
                        aria-expanded={showHelpMenu}
                        aria-controls={showHelpMenu ? 'help-actions' : undefined}
                        onClick={toggleHelpMenu}
                    >
                        <span className="bar_p">Help</span>
                    </GlassButton>
                    <span className="bar_right" aria-hidden="true" />
                    {isTravelPage && (
                        <GlassButton lens={false}
                            className="barItemBox wanderlist-button"
                            type="button"
                            aria-haspopup="dialog"
                            onClick={openWanderlist}
                        >
                            <span className="bar_p">Wanderlist</span>
                        </GlassButton>
                    )}
                    {isFilesPage && (
                        <GlassButton lens={false} className="barItemBox ping-button" type="button" onClick={onPingClick}>
                            <span className="bar_p ping-label">Ping</span>
                        </GlassButton>
                    )}
                    {isTaskPage && (
                        <>
                            <GlassButton lens={false}
                                className="barItemBox rheostat-button"
                                aria-haspopup="dialog"
                                aria-controls="rheostat-dialog"
                                onClick={() => setShowRheostat(true)}
                            >
                                <span className="bar_p">滑动变祖器</span>
                            </GlassButton>
                            <GlassButton lens={false}
                                className="barItemBox roadmap-button"
                                type="button"
                                aria-haspopup="dialog"
                                aria-controls="roadmap-modal"
                                onClick={openRoadmapModal}
                            >
                                <span className="bar_p">roadmap</span>
                            </GlassButton>
                            <GlassButton lens={false}
                                className={showPause ? 'barItemBox topbar-filter active' : 'barItemBox topbar-filter'}
                                type="button"
                                aria-pressed={showPause}
                                onClick={toggleShowPause}
                            >
                                <span className="bar_p">暂缓</span>
                            </GlassButton>
                            <GlassButton lens={false}
                                className={showDone ? 'barItemBox topbar-filter active' : 'barItemBox topbar-filter'}
                                type="button"
                                aria-pressed={showDone}
                                onClick={toggleShowDone}
                            >
                                <span className="bar_p">已完成</span>
                            </GlassButton>
                            <GlassButton lens={false}
                                className="barItemBox progress-button"
                                aria-expanded={showProgress}
                                aria-controls="progress-panel"
                                onClick={onProgressClick}
                            >
                                <span className="bar_p progress-label">Statistics</span>
                            </GlassButton>
                        </>
                    )}
                </nav>
                <HomeNotification />
                {renderHelp && (
                    <GlassMenu
                        hidden={!showHelpMenu}
                        id="help-actions"
                        aria-label="Help"
                        className="help-dropdown"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {helpMenuItems.map((item) => (
                            <GlassButton
                                key={item.label}
                                className="help-menu-item"
                                type="button"
                                onClick={item.action}
                            >
                                {item.label}
                            </GlassButton>
                        ))}
                    </GlassMenu>
                )}
            </header>
            {isTravelPage && renderWanderlist && <Wanderlist visible={wanderlistOpen} onClose={() => setWanderlistOpen(false)} />}
            <GlassDialog
                className="about-modal roadmap-modal"
                id="roadmap-modal"
                aria-labelledby="roadmap-title"
                aria-describedby="roadmap-description"
                onClick={closeOnDialogBackdrop}
                ref={roadmapDialog}
            >
                <header className="about-modal-header">
                    <GlassSurface variant="trim" />
                    <h3 id="roadmap-title">roadmap</h3>
                    <GlassButton
                        className="about-modal-close"
                        type="button"
                        aria-label="关闭 roadmap"
                        autoFocus
                        onClick={() => roadmapDialog.current?.close()}
                    >
                        ✕
                    </GlassButton>
                </header>
                <div className="about-modal-body">
                    <p id="roadmap-description">按年份与月份记录接下来要做的事情。</p>
                    {isTaskPage && <Roadmap />}
                </div>
            </GlassDialog>
            <GlassDialog
                ref={aboutDialog}
                className="about-modal about-site-dialog"
                aria-labelledby="about-title"
                onClose={() => setAbout(undefined)}
                onClick={closeOnDialogBackdrop}
            >
                {displayedAbout && (
                    <>
                        <header className="about-modal-header">
                            <GlassSurface variant="trim" />
                            <h3 id="about-title">{displayedAbout.title}</h3>
                            <GlassButton
                                className="about-modal-close"
                                type="button"
                                aria-label="关闭关于"
                                onClick={closeAboutModal}
                            >
                                ✕
                            </GlassButton>
                        </header>
                        <div className="about-modal-body">{displayedAbout.body}</div>
                    </>
                )}
            </GlassDialog>
        </div>
    );
}

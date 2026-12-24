import {localize, useLocale} from '../../i18n';
import {AboutContent} from './about';
import {GlassButton, GlassDialog, GlassMenu} from '../controls/glass-controls';
import {useEffect, useRef, useState, type MouseEvent} from 'react';
import {Link, useLocation} from 'react-router-dom';
import {useSite} from '../../services/site-state';
import {pages, type Page} from '../../config/pages';
import {closeOnDialogBackdrop} from '../dialog';
import {useIsoLayoutEffect, useRetained} from '../controls/glass-spring';
import {GlassSurface} from '../glass-surface/glass-surface';
import {HomeNotification} from './home-notification';
import {Roadmap} from '../roadmap/roadmap';
import {Wanderlist} from '../wanderlist/wanderlist';
import './topbar.component.scss';

export function Topbar() {
    const locale = useLocale();
    const help = localize(locale, '帮助', '說明', 'Help', 'ヘルプ');
    const aboutSite = localize(locale, '关于本站', '關於本站', 'About this site', 'このサイトについて');
    const roadmap = localize(locale, '路线图', '路線圖', 'Roadmap', 'ロードマップ');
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
    const [about, setAbout] = useState<Page>();
    const [wanderlistOpen, setWanderlistOpen] = useState(false);
    const displayedAbout = useRetained(about ?? null);
    const renderHelp = useRetained(showHelpMenu || null);
    const renderWanderlist = useRetained(wanderlistOpen || null);
    const roadmapDialog = useRef<HTMLDialogElement>(null);
    const aboutDialog = useRef<HTMLDialogElement>(null);
    const helpButton = useRef<HTMLButtonElement>(null);

    const helpMenu = useRef<HTMLDivElement>(null);

    useIsoLayoutEffect(() => {
        const nav = navRef.current;
        const button = helpButton.current;
        const menu = helpMenu.current;
        if (!showHelpMenu || !nav || !button || !menu) return;

        const position = () => {
            const x = button.offsetLeft - nav.scrollLeft;
            if (nav.clientWidth && (x + button.offsetWidth <= 0 || x >= nav.clientWidth)) {
                setShowHelpMenu(false);
                return;
            }
            const left = Math.max(0, Math.min(x, nav.clientWidth - menu.offsetWidth));
            menu.style.left = `${nav.offsetLeft + left}px`;
            menu.style.transformOrigin = `${x + button.offsetWidth / 2 - left}px top`;
        };
        position();
        nav.addEventListener('scroll', position);
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(position);
        observer?.observe(nav);
        observer?.observe(menu);
        nav.querySelectorAll('.barItemBox').forEach(item => observer?.observe(item));
        return () => {
            nav.removeEventListener('scroll', position);
            observer?.disconnect();
        };
    }, [showHelpMenu, locale]);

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
    }, [currentPage, locale]);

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
            id: 'about',
            label: currentPage === 'home' ? aboutSite : localize(locale, '关于', '關於', 'About', 'このページについて'),
            action: () => {
                setShowHelpMenu(false);
                setAbout(pages.find(page => page.path === currentPage) ?? pages[0]);
            },
        },
    ];
    if (isTaskPage)
        helpMenuItems.push(
            {
                id: 'now-profile',
                label: localize(locale, '我的 NowNowNow 主页', '我的 NowNowNow 首頁', 'My NowNowNow profile', 'NowNowNow のプロフィール'),
                action: () => {
                    window.open('https://nownownow.com/p/OPSc', '_blank');
                },
            },
            {
                id: 'discussions',
                label: localize(locale, '讨论区', '討論區', 'Discussions', 'ディスカッション'),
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
                    aria-label={localize(locale, '主导航', '主導覽', 'Main navigation', 'メインナビゲーション')}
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
                            <span className={page.path === 'home' ? 'bar_title bar_p' : 'bar_p'}>{page.label[locale]}</span>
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
                        <span className="bar_p">{help}</span>
                    </GlassButton>
                    <span className="bar_right" aria-hidden="true" />
                    {isTravelPage && (
                        <GlassButton lens={false}
                            className="barItemBox wanderlist-button"
                            type="button"
                            aria-haspopup="dialog"
                            onClick={openWanderlist}
                        >
                            <span className="bar_p">{localize(locale, '旅行清单', '旅行清單', 'Wanderlist', '旅リスト')}</span>
                        </GlassButton>
                    )}
                    {isFilesPage && (
                        <GlassButton lens={false} className="barItemBox ping-button" type="button" onClick={onPingClick}>
                            <span className="bar_p ping-label">{localize(locale, '检测链接', '檢查連結', 'Ping', '確認')}</span>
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
                                <span className="bar_p">{localize(locale, '滑动变祖器', '滑動變祖器', 'Ancestor Slider', '変祖器')}</span>
                            </GlassButton>
                            <GlassButton lens={false}
                                className="barItemBox roadmap-button"
                                type="button"
                                aria-haspopup="dialog"
                                aria-controls="roadmap-modal"
                                onClick={openRoadmapModal}
                            >
                                <span className="bar_p">{roadmap}</span>
                            </GlassButton>
                            <GlassButton lens={false}
                                className={showPause ? 'barItemBox topbar-filter active' : 'barItemBox topbar-filter'}
                                type="button"
                                aria-pressed={showPause}
                                onClick={toggleShowPause}
                            >
                                <span className="bar_p">{localize(locale, '暂缓', '暫緩', 'Paused', '保留')}</span>
                            </GlassButton>
                            <GlassButton lens={false}
                                className={showDone ? 'barItemBox topbar-filter active' : 'barItemBox topbar-filter'}
                                type="button"
                                aria-pressed={showDone}
                                onClick={toggleShowDone}
                            >
                                <span className="bar_p">{localize(locale, '已完成', '已完成', 'Completed', '完了')}</span>
                            </GlassButton>
                            <GlassButton lens={false}
                                className="barItemBox progress-button"
                                aria-expanded={showProgress}
                                aria-controls="progress-panel"
                                onClick={onProgressClick}
                            >
                                <span className="bar_p progress-label">{localize(locale, '统计', '統計', 'Statistics', '統計')}</span>
                            </GlassButton>
                        </>
                    )}
                </nav>
                <HomeNotification />
                {renderHelp && (
                    <GlassMenu
                        hidden={!showHelpMenu}
                        ref={helpMenu}
                        id="help-actions"
                        aria-label={help}
                        className="help-dropdown"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {helpMenuItems.map((item) => (
                            <GlassButton
                                key={item.id}
                                lens={false}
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
                    <h3 id="roadmap-title">{roadmap}</h3>
                    <GlassButton
                        className="about-modal-close"
                        type="button"
                        aria-label={localize(locale, '关闭路线图', '關閉路線圖', 'Close roadmap', 'ロードマップを閉じる')}
                        autoFocus
                        onClick={() => roadmapDialog.current?.close()}
                    >
                        ✕
                    </GlassButton>
                </header>
                <div className="about-modal-body">
                    <p id="roadmap-description">{localize(locale, '按年份与月份记录接下来要做的事情。', '按年份與月份記錄接下來要做的事情。', 'Plans for the coming months, organized by year and month.', 'これからの予定を年月ごとにまとめています。')}</p>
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
                            <h3 id="about-title">{displayedAbout.path === 'home' ? aboutSite : localize(locale,
                                '关于' + displayedAbout.label[locale], '關於' + displayedAbout.label[locale],
                                'About ' + displayedAbout.label[locale], displayedAbout.label[locale] + 'について')}</h3>
                            <GlassButton
                                className="about-modal-close"
                                type="button"
                                aria-label={localize(locale, '关闭关于', '關閉關於', 'Close About', '説明を閉じる')}
                                onClick={closeAboutModal}
                            >
                                ✕
                            </GlassButton>
                        </header>
                        <div className="about-modal-body"><AboutContent page={displayedAbout} /></div>
                    </>
                )}
            </GlassDialog>
        </div>
    );
}

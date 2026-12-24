import {localize, useLocale} from '../../i18n';
import {useEffect, useRef, useState} from 'react';
import {useMatch} from 'react-router-dom';
import {homeNotification} from '../../config/home-notification';
import {useIsoLayoutEffect} from '../controls/glass-spring';
import {GlassButton, GlassPanel} from '../controls/glass-controls';
import './home-notification.scss';

const {sender, avatar, message} = homeNotification;

export function HomeNotification() {
    const locale = useLocale();
    const onHome = Boolean(useMatch('/home'));
    // The topbar survives route changes and remounts on a fresh page load.
    const seen = useRef(false);
    const container = useRef<HTMLDivElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const card = useRef<HTMLElement>(null);
    const [mode, setMode] = useState<'automatic' | 'paused' | 'manual' | null>(null);

    useIsoLayoutEffect(() => {
        const panel = document.querySelector<HTMLElement>('.profile-layout');
        if (onHome && panel && card.current && window.ResizeObserver) {
            return trackOverlap(panel, card.current);
        }
    }, [onHome]);

    function show(next: 'automatic' | 'manual') {
        seen.current = true;
        setMode(next);
    }

    useEffect(() => {
        if (onHome && message.trim() && !seen.current) show('automatic');
        if (!onHome) setMode(null);
    }, [onHome]);

    useEffect(() => {
        if (mode !== 'automatic') return;
        const timeout = window.setTimeout(() => setMode(null), 8000);
        return () => window.clearTimeout(timeout);
    }, [mode]);

    useEffect(() => {
        if (!mode) return;
        function closeOutside(event: MouseEvent) {
            if (!container.current?.contains(event.target as Node)) setMode(null);
        }
        function closeOnEscape(event: KeyboardEvent) {
            if (event.key === 'Escape') dismiss();
        }
        document.addEventListener('click', closeOutside, true);
        document.addEventListener('keydown', closeOnEscape);
        return () => {
            document.removeEventListener('click', closeOutside, true);
            document.removeEventListener('keydown', closeOnEscape);
        };
    }, [mode]);

    function dismiss() {
        if (container.current?.contains(document.activeElement)) trigger.current?.focus();
        setMode(null);
    }

    if (!message.trim()) return null;
    return (
        <div className="home-notification" ref={container} lang={locale}>
            <GlassButton
                className="notification-trigger"
                ref={trigger}
                aria-label={localize(locale, '主页消息', '首頁訊息', 'Home notifications', 'ホームのお知らせ')}
                title={localize(locale, '主页消息', '首頁訊息', 'Home notifications', 'ホームのお知らせ')}
                aria-expanded={Boolean(mode)}
                aria-controls="home-message"
                onClick={() => mode ? dismiss() : show('manual')}
            >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5.5 10a6.5 6.5 0 0 1 13 0c0 5.5 2.5 5.2 2.5 7a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1c0-1.8 2.5-1.5 2.5-7ZM10 21q2 2 4 0M12 2v1.5" />
                </svg>
            </GlassButton>
            <GlassPanel
                ref={card}
                id="home-message"
                className="notification-card"
                hidden={!mode}
                onMouseEnter={() => setMode(current => current === 'automatic' ? 'paused' : current)}
                onMouseLeave={() => setMode(current => current === 'paused' ? 'automatic' : current)}
                onFocus={() => setMode('manual')}
            >
                <span className="notification-avatar">
                    <img src={avatar} alt="" width="50" height="50" />
                </span>
                <div role="status">
                    <strong>{sender}</strong>
                    <p>{homeNotification.localized?.[locale] ?? message}</p>
                </div>
                <GlassButton className="notification-close" aria-label={localize(locale, '关闭消息', '關閉訊息', 'Dismiss notification', 'お知らせを閉じる')} onClick={dismiss}>×</GlassButton>
            </GlassPanel>
        </div>
    );
}

// Cut the rounded notification silhouette out of the panel's decorative passes.
// The live content (including the portrait) stays in the notification backdrop.
function trackOverlap(panel: HTMLElement, card: HTMLElement) {
    const key = '--profile-rim-clip';
    let frame = 0;
    let masks: Animation[] = [];
    function update() {
        frame = 0;
        masks.forEach(mask => mask.cancel());
        masks = [];
        const box = card.getBoundingClientRect();
        if (!box.width) {
            panel.style.removeProperty(key);
            return;
        }
        const bounds = panel.getBoundingClientRect();
        const left = box.left - bounds.left, y = box.top - bounds.top;
        const bottom = y + box.height;
        const r = Math.min(parseFloat(getComputedStyle(card).borderTopLeftRadius), box.width / 2, box.height / 2);
        const arc = 'A' + r + ' ' + r + ' 0 0 1';
        const outer = `M-32 -32 H${bounds.width + 32} V${bounds.height + 32} H-32 Z`;
        function clip(x: number) {
            const right = x + box.width;
            const outline = `M${x + r} ${y} H${right - r} ${arc} ${right} ${y + r}
                V${bottom - r} ${arc} ${right - r} ${bottom} H${x + r} ${arc} ${x} ${bottom - r}
                V${y + r} ${arc} ${x + r} ${y} Z`;
            return `path(evenodd, "${outer} ${outline.replace(/\s+/g, ' ')}")`;
        }
        // Give the browser the two endpoints on the slide's own timeline.
        // Only geometry changes and interrupted transitions need new keyframes.
        const slide = card.getAnimations?.().find(a => 'transitionProperty' in a && a.transitionProperty === 'translate');
        const progress = slide?.effect?.getComputedTiming().progress ?? 1;
        if (slide?.effect && slide.startTime != null && progress < .999 && typeof panel.animate === 'function') {
            const rest = card.parentElement!.getBoundingClientRect().right - bounds.left - box.width;
            const end = card.hidden ? rest + box.width + 40 : rest;
            const start = (left - progress * end) / (1 - progress);
            const frames = {clipPath: [clip(start), clip(end)]};
            const options = {...slide.effect.getTiming(), fill: 'both' as const};
            masks = [
                panel.animate(frames, {...options, pseudoElement: '::before'}),
                ...Array.from(panel.querySelectorAll(':scope > .glass-surface, :scope > .glass-backdrop'),
                    layer => layer.animate(frames, options)),
            ];
            for (const mask of masks) mask.startTime = slide.startTime;
            panel.style.setProperty(key, clip(end));
        } else {
            if (left >= bounds.width || y >= bounds.height || left + box.width <= 0 || bottom <= 0) {
                panel.style.removeProperty(key);
            } else panel.style.setProperty(key, clip(left));
            if (slide?.playState === 'running') schedule();
        }
    }
    function schedule() {
        if (!frame && (!card.hidden || panel.style.getPropertyValue(key))) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(card);
    observer.observe(panel);
    const layers = new MutationObserver(schedule);
    layers.observe(panel, {childList: true});
    card.addEventListener('transitionrun', schedule);
    card.addEventListener('transitionend', schedule);
    card.addEventListener('transitioncancel', schedule);
    window.addEventListener('resize', schedule);
    const scroller = panel.parentElement!;
    scroller.addEventListener('scroll', schedule);
    return () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
        layers.disconnect();
        masks.forEach(mask => mask.cancel());
        card.removeEventListener('transitionrun', schedule);
        card.removeEventListener('transitionend', schedule);
        card.removeEventListener('transitioncancel', schedule);
        window.removeEventListener('resize', schedule);
        scroller.removeEventListener('scroll', schedule);
        panel.style.removeProperty(key);
    };
}

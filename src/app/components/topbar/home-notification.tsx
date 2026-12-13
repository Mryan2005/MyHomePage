import {useEffect, useRef, useState} from 'react';
import {useMatch} from 'react-router-dom';
import {homeNotification} from '../../config/home-notification';
import {useIsoLayoutEffect} from '../controls/glass-spring';
import {GlassButton, GlassPanel} from '../controls/glass-controls';
import './home-notification.scss';

const {sender, avatar, message} = homeNotification;

export function HomeNotification() {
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
        <div className="home-notification" ref={container} lang="zh-CN">
            <GlassButton
                className="notification-trigger"
                ref={trigger}
                aria-label="主页消息"
                title="主页消息"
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
                    <p>{message}</p>
                </div>
                <GlassButton className="notification-close" aria-label="关闭消息" onClick={dismiss}>×</GlassButton>
            </GlassPanel>
        </div>
    );
}

// Cut the rounded notification silhouette out of the panel's decorative passes.
// The live content (including the portrait) stays in the notification backdrop.
function trackOverlap(panel: HTMLElement, card: HTMLElement) {
    const key = '--profile-rim-clip';
    let frame = 0;
    function update() {
        frame = 0;
        const box = card.getBoundingClientRect();
        if (!box.width) {
            panel.style.removeProperty(key);
            return;
        }
        const bounds = panel.getBoundingClientRect();
        const x = box.left - bounds.left, y = box.top - bounds.top;
        const right = x + box.width, bottom = y + box.height;
        if (x >= bounds.width || y >= bounds.height || right <= 0 || bottom <= 0) {
            panel.style.removeProperty(key);
        } else {
            const r = Math.min(parseFloat(getComputedStyle(card).borderTopLeftRadius), box.width / 2, box.height / 2);
            const arc = 'A' + r + ' ' + r + ' 0 0 1';
            const outline = `M${x + r} ${y} H${right - r} ${arc} ${right} ${y + r}
                V${bottom - r} ${arc} ${right - r} ${bottom} H${x + r} ${arc} ${x} ${bottom - r}
                V${y + r} ${arc} ${x + r} ${y} Z`;
            // Include the external shadow in the outer rectangle.
            const outer = `M-32 -32 H${bounds.width + 32} V${bounds.height + 32} H-32 Z`;
            panel.style.setProperty(key, `path(evenodd, "${outer} ${outline.replace(/\s+/g, ' ')}")`);
        }
        if (card.getAnimations?.().some(animation => animation.playState === 'running')) schedule();
    }
    function schedule() {
        if (!frame && (!card.hidden || panel.style.getPropertyValue(key))) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(card);
    observer.observe(panel);
    card.addEventListener('transitionrun', schedule);
    window.addEventListener('resize', schedule);
    const scroller = panel.parentElement!;
    scroller.addEventListener('scroll', schedule);
    return () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
        card.removeEventListener('transitionrun', schedule);
        window.removeEventListener('resize', schedule);
        scroller.removeEventListener('scroll', schedule);
        panel.style.removeProperty(key);
    };
}

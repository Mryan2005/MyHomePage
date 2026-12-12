import {useEffect, useRef, useState} from 'react';
import {useMatch} from 'react-router-dom';
import {homeNotification} from '../../config/home-notification';
import {GlassButton, GlassPanel} from '../controls/glass-controls';
import './home-notification.scss';

const storageKey = 'home.lastNotification';
const {sender, avatar, message} = homeNotification;

export function HomeNotification() {
    const onHome = Boolean(useMatch('/home'));
    const seen = useRef(false);
    const container = useRef<HTMLDivElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const [mode, setMode] = useState<'automatic' | 'paused' | 'manual' | null>(null);

    function show(next: 'automatic' | 'manual') {
        seen.current = true;
        try {
            if (next === 'automatic' && localStorage.getItem(storageKey) === message) return;
            localStorage.setItem(storageKey, message);
        } catch {
            // Keep the in-memory flag when browser storage is blocked.
        }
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

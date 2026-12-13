import {GlassButton} from '../controls/glass-controls';
import {GlassSurface} from '../glass-surface/glass-surface';
import {useSite} from '../../services/site-state';
import {useCallback, useEffect, useRef, useState, type ChangeEvent, type CSSProperties} from 'react';
import {
    ANCESTOR_ALLOW_PULL_BACK,
    ANCESTOR_BLOCKED_BACKWARD_MESSAGES,
    ANCESTOR_CURRENT_VIBE,
    ANCESTOR_FORWARD_HINT,
    ANCESTOR_RANKS as ranks,
} from '../../data/ancestor-rheostat';
import './sliding-ancestor-rheostat.scss';

const currentVibeIndex = Math.max(0, Math.min(ranks.length - 1, ANCESTOR_CURRENT_VIBE));
const currentVibe = ranks[currentVibeIndex];

export function SlidingAncestorRheostat() {
    const {showRheostat: open, setShowRheostat: setOpen} = useSite();
    const dialog = useRef<HTMLDialogElement>(null);
    const slider = useRef<HTMLInputElement>(null);
    const [selectedIndex, setSelectedIndex] = useState(currentVibeIndex);
    const [dragPosition, setDragPosition] = useState(currentVibeIndex);
    const [feedback, setFeedback] = useState('');
    const feedbackTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    useEffect(() => {
        if (open && !dialog.current?.open) {
            dialog.current?.showModal();
            slider.current?.focus();
        } else if (!open && dialog.current?.open) {
            dialog.current.close();
        }
    }, [open]);

    useEffect(() => {
        const images = ranks.map((rank) => {
            const image = new Image();
            image.decoding = 'async';
            image.src = rank.image;
            void image.decode?.().catch(() => undefined);
            return image;
        });
        return () => {
            clearTimeout(feedbackTimer.current);
            images.length = 0;
        };
    }, []);

    const selectRank = useCallback(
        (index: number, position?: number) => {
            const nextIndex = Math.max(0, Math.min(ranks.length - 1, Math.round(index)));
            if (nextIndex < currentVibeIndex && !ANCESTOR_ALLOW_PULL_BACK) {
                const messages = ANCESTOR_BLOCKED_BACKWARD_MESSAGES;
                window.alert(messages[Math.floor(Math.random() * messages.length)] ?? '不能往回拉。');
                return;
            }
            setSelectedIndex(nextIndex);
            setDragPosition(position ?? nextIndex);
            if (nextIndex > selectedIndex) {
                setFeedback(ANCESTOR_FORWARD_HINT[nextIndex] ?? '');
                clearTimeout(feedbackTimer.current);
                feedbackTimer.current = setTimeout(() => setFeedback(''), 2400);
            }
        },
        [selectedIndex],
    );

    useEffect(() => {
        if (!open) return;
        function handleKey(event: KeyboardEvent) {
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault();
                selectRank(selectedIndex + (event.key === 'ArrowRight' ? 1 : -1));
            }
        }
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [open, selectRank, selectedIndex]);

    function onRangeInput(event: ChangeEvent<HTMLInputElement>) {
        const position = Math.max(0, Math.min(ranks.length - 1, Number(event.currentTarget.value)));
        const next =
            position > dragPosition
                ? Math.ceil(position)
                : position < dragPosition
                  ? Math.floor(position)
                  : selectedIndex;
        selectRank(next, position);
    }

    const selectedRank = ranks[selectedIndex];
    const statusLabel =
        selectedIndex === currentVibeIndex ? '当前状态' : selectedIndex < currentVibeIndex ? '糟糕的状态' : '理想状态';
    const selectedStatus = ANCESTOR_FORWARD_HINT[selectedIndex] ?? '';
    const progress = (dragPosition / (ranks.length - 1)) * 100;
    const intensity = String(selectedIndex * 6).padStart(2, '0');
    const thumbPosition = `calc(${progress}% + ${27 - 54 * (progress / 100)}px)`;

    return (
        <dialog
            ref={dialog}
            className="rheostat-overlay"
            id="rheostat-dialog"
            aria-labelledby="rheostat-title"
            onClose={() => setOpen(false)}
            onClick={(event) => {
                if (event.target === event.currentTarget) event.currentTarget.close();
            }}
        >
            <section className="rheostat-dialog" style={{'--rank-accent': selectedRank.accent} as CSSProperties}>
                <GlassSurface variant="clear" />
                <GlassButton
                    className="rheostat-close"
                    aria-label="关闭滑动变祖器"
                    onClick={() => dialog.current?.close()}
                >
                    ✕
                </GlassButton>
                <header className="rheostat-header">
                    <hgroup>
                        <p className="rheostat-kicker">变阻器 → 变祖器</p>
                        <h2 id="rheostat-title">
                            滑动变
                            <span>祖</span>器
                        </h2>
                        <p className="rheostat-en">Sliding Ancestor Rheostat</p>
                    </hgroup>
                    <div className="rheostat-meter">
                        <GlassSurface variant="trim" />
                        <span>祖气强度</span>
                        <strong>
                            {intensity} <em>Ω</em>
                        </strong>
                    </div>
                </header>
                <div className="rheostat-stage">
                    <figure className="rank-portrait">
                        <img src={selectedRank.image} alt={selectedRank.name + '级形象'} />
                        <figcaption>
                            {'LEVEL '}
                            {selectedIndex}
                            {' · '}
                            {selectedIndex + 1}
                            {' / '}
                            {ranks.length}
                        </figcaption>
                    </figure>
                </div>
                <section className="rank-reading" aria-live="polite">
                    <div className="rank-summary rank-summary-left">
                        <span>{statusLabel}</span>
                        <strong>{selectedStatus}</strong>
                    </div>
                    <div className="rank-title-line">
                        <h3>{selectedRank.name}</h3>
                        <p>
                            {'当前风评是 '}
                            {currentVibe.name}
                        </p>
                    </div>
                    <div className="rank-summary rank-summary-right">
                        <span>
                            {'档 '}
                            {selectedIndex + 1}
                            {' / '}
                            {ranks.length}
                        </span>
                        <strong>
                            {'祖气 '}
                            {intensity}
                            {' Ω'}
                        </strong>
                    </div>
                </section>
                <section className="rheostat-instrument" aria-label="祖级选择器">
                    <div className="range-wrap">
                        <div className="range-rail" aria-hidden="true">
                            <GlassSurface variant="trim" />
                            <span className="range-fill" style={{width: progress + '%'}} />
                        </div>
                        <input
                            ref={slider}
                            className="rank-range"
                            type="range"
                            min="0"
                            max={ranks.length - 1}
                            step="any"
                            aria-label="选择祖级"
                            aria-valuetext={selectedRank.name}
                            value={dragPosition}
                            onChange={(event) => onRangeInput(event)}
                        />
                        <span className="image-thumb" aria-hidden="true" style={{left: thumbPosition}}>
                            {open && <GlassSurface variant="lens" />}
                            <img alt="" src={selectedRank.image} />
                        </span>
                    </div>
                    <div className="rank-scale">
                        {ranks.map((rank) => (
                            <GlassButton
                                key={rank.level}
                                className={('' + (rank.level === selectedIndex ? ' active' : '')).trim()}
                                type="button"
                                aria-pressed={rank.level === selectedIndex}
                                onClick={() => selectRank(rank.level)}
                            >
                                <strong>
                                    {rank.level} {rank.name}
                                </strong>
                            </GlassButton>
                        ))}
                    </div>
                    <p className="rheostat-hint">← 滑动变祖 · 越往右祖气越浓 →</p>
                </section>
                {feedback ? (
                    <p className="rheostat-feedback" role="status">
                        {' '}
                        {feedback}{' '}
                    </p>
                ) : null}
            </section>
        </dialog>
    );
}

import {localize, useLocale} from '../../i18n';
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
    const locale = useLocale();
    const {showRheostat: open, setShowRheostat: setOpen} = useSite();
    const dialog = useRef<HTMLDialogElement>(null);
    const slider = useRef<HTMLInputElement>(null);
    const [selectedIndex, setSelectedIndex] = useState(currentVibeIndex);
    const [dragPosition, setDragPosition] = useState(currentVibeIndex);
    const [feedbackIndex, setFeedbackIndex] = useState<number>();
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
                const warning = messages[Math.floor(Math.random() * messages.length)];
                window.alert(warning?.[locale] ?? localize(locale, '不能往回拉。', '不能往回拉。', 'You can’t go back.', 'これ以上戻せません。'));
                return;
            }
            setSelectedIndex(nextIndex);
            setDragPosition(position ?? nextIndex);
            if (nextIndex > selectedIndex) {
                setFeedbackIndex(nextIndex);
                clearTimeout(feedbackTimer.current);
                feedbackTimer.current = setTimeout(() => setFeedbackIndex(undefined), 2400);
            }
        },
        [selectedIndex, locale],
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
    const rankName = selectedRank.name[locale];
    const statusLabel = selectedIndex === currentVibeIndex
        ? localize(locale, '当前状态', '目前狀態', 'Right now', '今の状態')
        : selectedIndex < currentVibeIndex
          ? localize(locale, '糟糕的状态', '糟糕的狀態', 'Rock bottom', '最悪の状態')
          : localize(locale, '理想状态', '理想狀態', 'The dream', '理想の状態');
    const selectedStatus = ANCESTOR_FORWARD_HINT[selectedIndex]?.[locale];
    const feedback = feedbackIndex === undefined ? undefined : ANCESTOR_FORWARD_HINT[feedbackIndex]?.[locale];
    const progress = (dragPosition / (ranks.length - 1)) * 100;
    const intensity = String(selectedIndex * 6).padStart(2, '0');
    const thumbPosition = `calc(${progress}% + ${27 - 54 * (progress / 100)}px)`;

    return (
        <dialog
            ref={dialog}
            className="rheostat-overlay"
            id="rheostat-dialog"
            lang={locale}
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
                    aria-label={localize(locale, '关闭滑动变祖器', '關閉滑動變祖器', 'Close ancestor slider', 'スライド式変祖器を閉じる')}
                    onClick={() => dialog.current?.close()}
                >
                    ✕
                </GlassButton>
                <header className="rheostat-header">
                    <hgroup>
                        <p className="rheostat-kicker">
                            {localize(locale, '变阻器 → 变祖器', '變阻器 → 變祖器', 'Resistor → Ancestor', '可変抵抗器 → 変祖器')}
                        </p>
                        <h2 id="rheostat-title">
                            {localize(locale, '滑动变', '滑動變', 'Sliding ', 'スライド式変')}
                            <span>{locale === 'en' ? 'Ancestor' : '祖'}</span>
                            {locale === 'en' ? ' Rheostat' : '器'}
                        </h2>
                        <p className="rheostat-en">
                            {localize(locale, '滑动调节祖气', '滑動調節祖氣', 'Slide to ascend', 'スライドで祖気を調整')}
                        </p>
                    </hgroup>
                    <div className="rheostat-meter">
                        <GlassSurface variant="trim" />
                        <span>{localize(locale, '祖气强度', '祖氣強度', 'Ancestral power', '祖気の強さ')}</span>
                        <strong>
                            {intensity} <em>Ω</em>
                        </strong>
                    </div>
                </header>
                <div className="rheostat-stage">
                    <figure className="rank-portrait">
                        <img
                            src={selectedRank.image}
                            alt={localize(locale, `${rankName}级形象`, `${rankName}級形象`, `Portrait of ${rankName}`, `${rankName}の姿`)}
                        />
                        <figcaption>
                            {localize(locale, '等级 ', '等級 ', 'LEVEL ', 'レベル ')}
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
                        <h3>{rankName}</h3>
                        <p>
                            {localize(locale, '当前风评是 ', '目前風評是 ', 'Reputation: ', '今の評判は ')}
                            {currentVibe.name[locale]}
                        </p>
                    </div>
                    <div className="rank-summary rank-summary-right">
                        <span>
                            {localize(locale, '档 ', '檔 ', 'Rank ', '段階 ')}
                            {selectedIndex + 1}
                            {' / '}
                            {ranks.length}
                        </span>
                        <strong>
                            {localize(locale, '祖气 ', '祖氣 ', 'Power ', '祖気 ')}
                            {intensity}
                            {' Ω'}
                        </strong>
                    </div>
                </section>
                <section className="rheostat-instrument" aria-label={localize(locale, '祖级选择器', '祖級選擇器', 'Ancestor rank selector', '祖のランク設定')}>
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
                            aria-label={localize(locale, '选择祖级', '選擇祖級', 'Choose ancestor rank', '祖のランクを選択')}
                            aria-valuetext={rankName}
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
                                    {rank.level} {rank.name[locale]}
                                </strong>
                            </GlassButton>
                        ))}
                    </div>
                    <p className="rheostat-hint">
                        {localize(
                            locale,
                            '← 滑动变祖 · 越往右祖气越浓 →',
                            '← 滑動變祖 · 越往右祖氣越濃 →',
                            '← Slide right to boost your ancestral power →',
                            '← 右へスライドするほど祖気が高まる →',
                        )}
                    </p>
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

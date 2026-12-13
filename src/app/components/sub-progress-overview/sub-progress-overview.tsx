import {GlassSurface} from '../glass-surface/glass-surface';
import {Fragment, useEffect, useRef, useState} from 'react';
import {getDiscussions, getProgressSegments} from '../../services/discussions';
import {useSite} from '../../services/site-state';
import {GlassButton, GlassDialog} from '../controls/glass-controls';
import {closeOnDialogBackdrop} from '../dialog';
import './sub-progress-overview.scss';

export function ProgressOverview() {
    const {showProgress: show, setShowProgress} = useSite();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [segments, setSegments] = useState<ReturnType<typeof getProgressSegments>>([]);
    const [totalDiscussions, setTotalDiscussions] = useState(0);
    const dialog = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        if (show && !dialog.current?.open) dialog.current?.showModal();
        else if (!show && dialog.current?.open) dialog.current.close();
    }, [show]);

    useEffect(() => {
        if (!show) return;
        const controller = new AbortController();
        const {signal} = controller;
        setLoading(true);
        setError('');
        getDiscussions(signal)
            .then((discussions) => {
                if (signal.aborted) return;
                setSegments(getProgressSegments(discussions));
                setTotalDiscussions(discussions.length);
            })
            .catch(() => {
                if (!signal.aborted) setError('加载进度数据失败');
            })
            .finally(() => {
                if (!signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [show]);

    return (
        <GlassDialog
            ref={dialog}
            id="progress-panel"
            aria-labelledby="progress-title"
            className={('progress-panel' + (show ? ' active' : '')).trim()}
            onClick={closeOnDialogBackdrop}
            onClose={() => setShowProgress(false)}
        >
            <header className="panel-header">
                <GlassSurface variant="trim" />
                <h2 id="progress-title">Life Progress</h2>
                <GlassButton
                    autoFocus
                    aria-label="关闭进度统计"
                    className="close-btn"
                    onClick={() => dialog.current?.close()}
                >
                    <svg
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                    >
                        <path d="M1 1l12 12M13 1L1 13" />
                    </svg>
                </GlassButton>
            </header>
            {loading ? <div className="loading">Loading...</div> : null}

            {error ? <div className="error">{error}</div> : null}

            {!loading && !error ? (
                <div className="panel-body">
                    <div className="bar-track">
                        <GlassSurface variant="trim" />
                        {segments.map((seg) => (
                            <Fragment key={seg.key}>
                                {seg.pct > 0 ? (
                                    <span
                                        className="bar-segment"
                                        data-label={seg.label}
                                        style={{width: seg.pct + '%', backgroundColor: seg.color}}
                                    />
                                ) : null}
                            </Fragment>
                        ))}
                    </div>
                    <div className="legend">
                        {segments.map((seg) => (
                            <div key={seg.key} className="legend-item">
                                <GlassSurface variant="lens" />
                                <span className="legend-dot" style={{backgroundColor: seg.color}} />
                                <span className="legend-label" style={{fontWeight: seg.key === 'done' ? '' : '600'}}>
                                    {seg.label}
                                </span>
                                <span className="legend-pct">{seg.pctText}</span>
                            </div>
                        ))}
                    </div>
                </div>
            ) : null}
        </GlassDialog>
    );
}

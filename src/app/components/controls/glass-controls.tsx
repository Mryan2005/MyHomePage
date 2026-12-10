import {useId, useRef, type ComponentProps} from 'react';
import {GlassSurface} from '../glass-surface/glass-surface';
import './glass-controls.scss';

export function GlassPanel({className = '', followWithin, children, ...props}: ComponentProps<'section'> & {followWithin?: string}) {
    const drop = useRef<HTMLSpanElement>(null);
    function hideDrop() {
        if (drop.current) drop.current.hidden = true;
    }
    return (
        <section {...props} className={`glass-panel ${className}`}
            onPointerMove={followWithin ? event => {
                const lens = drop.current;
                if (!lens) return;
                if (event.pointerType !== 'mouse' || !(event.target as Element).closest(followWithin)) {
                    hideDrop();
                    return;
                }
                const panel = event.currentTarget;
                const rect = panel.getBoundingClientRect();
                const x = event.clientX - rect.left - panel.clientLeft + panel.scrollLeft;
                const y = event.clientY - rect.top - panel.clientTop + panel.scrollTop;
                lens.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
                lens.hidden = false;
            } : props.onPointerMove}
            onPointerLeave={followWithin ? hideDrop : props.onPointerLeave}
            onKeyDownCapture={followWithin ? hideDrop : props.onKeyDownCapture}
        >
            <GlassSurface />
            {followWithin && <span hidden ref={drop} className="panel-pointer-drop" aria-hidden="true"><GlassSurface variant="lens" /></span>}
            {children}
        </section>
    );
}

export function GlassDialog({className = '', children, ...props}: ComponentProps<'dialog'>) {
    return (
        <dialog {...props} className={`glass-dialog ${className}`}>
            <GlassSurface />
            {children}
        </dialog>
    );
}

// Controls share their panel's lens. Only a standalone action or the current
// navigation item gets its own lens, behind its label and hit target.
export function GlassButton({
    className = '',
    lens = false,
    children,
    ...props
}: ComponentProps<'button'> & {lens?: boolean}) {
    return (
        <button type="button" {...props} className={`glass-action ${className}`} data-lens={lens || undefined}>
            {lens && <GlassSurface variant="lens" />}
            {children}
        </button>
    );
}

export function GlassLink({className = '', ...props}: ComponentProps<'a'>) {
    return <a {...props} className={`glass-action ${className}`} />;
}

export function GlassMenu({children, ...props}: ComponentProps<'div'>) {
    return (
        <div role="group" {...props}>
            <GlassSurface />
            {children}
        </div>
    );
}

export function GlassSearch({value, onChange}: {value: string; onChange: (text: string) => void}) {
    const fieldId = useId();
    return (
        <div role="search" className="finder-search">
            <label htmlFor={fieldId} aria-hidden="true">
                <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <circle cx="7" cy="7" r="4.5" />
                    <path d="m10.5 10.5 3.5 3.5" />
                </svg>
            </label>
            <input
                id={fieldId}
                type="search"
                aria-label="搜索文件"
                placeholder="搜索"
                value={value}
                onChange={(event) => onChange(event.currentTarget.value)}
            />
        </div>
    );
}

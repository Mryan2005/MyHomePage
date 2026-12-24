import {useId, type ComponentProps} from 'react';
import {localize, useLocale} from '../../i18n';
import {GlassSurface} from '../glass-surface/glass-surface';
import './glass-controls.scss';

export function GlassPanel({className = '', children, ...props}: ComponentProps<'section'>) {
    return (
        <section {...props} className={`glass-panel ${className}`}>
            <GlassSurface />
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

// Inline text actions can opt out when their enclosing reading block owns the lens.
export function GlassButton({
    className = '',
    lens = true,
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
    const locale = useLocale();
    const fieldId = useId();
    return (
        <div role="search" className="finder-search">
            <GlassSurface variant="lens" />
            <label htmlFor={fieldId} aria-hidden="true">
                <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <circle cx="7" cy="7" r="4.5" />
                    <path d="m10.5 10.5 3.5 3.5" />
                </svg>
            </label>
            <input
                id={fieldId}
                type="search"
                aria-label={localize(locale, '搜索文件', '搜尋檔案', 'Search files', 'ファイルを検索')}
                placeholder={localize(locale, '搜索', '搜尋', 'Search', '検索')}
                value={value}
                onChange={(event) => onChange(event.currentTarget.value)}
            />
        </div>
    );
}

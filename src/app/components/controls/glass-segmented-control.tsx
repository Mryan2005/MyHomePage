'use client';

import {GlassSurface} from '../glass-surface/glass-surface';
import {type CSSProperties, type KeyboardEvent, type ReactNode, useState} from 'react';

export type GlassSegmentedControlItem = {
    value: string;
    label: ReactNode;
    disabled?: boolean;
};

export type GlassSegmentedControlProps = {
    items: GlassSegmentedControlItem[];
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    /** Submits the selected value with a form under this name. */
    name?: string;
    disabled?: boolean;
    className?: string;
    style?: CSSProperties;
    'aria-label': string;
};

export function GlassSegmentedControl({
    items,
    value: valueProp,
    defaultValue,
    onValueChange,
    name,
    disabled = false,
    className,
    style,
    'aria-label': ariaLabel,
}: GlassSegmentedControlProps) {
    const [uncontrolled, setUncontrolled] = useState(defaultValue ?? items[0]?.value);
    const current = valueProp ?? uncontrolled;

    const [drag, setDrag] = useState<number | null>(null);
    const count = items.length;
    const activeIndex = Math.max(
        0,
        items.findIndex((item) => item.value === current),
    );

    /** Selects a segment and returns where the glass belongs. */
    const select = (index: number) => {
        const item = items[index];
        if (!item || item.disabled) return activeIndex;
        if (item.value !== current) {
            if (valueProp === undefined) setUncontrolled(item.value);
            onValueChange?.(item.value);
        }
        return index;
    };


    const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
        const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown';
        const back = event.key === 'ArrowLeft' || event.key === 'ArrowUp';
        if (!forward && !back && event.key !== 'Home' && event.key !== 'End') return;
        event.preventDefault();
        // Skip disabled segments, wrapping around like native radio groups.
        const direction = forward || event.key === 'Home' ? 1 : -1;
        let target = event.key === 'Home' ? 0 : event.key === 'End' ? count - 1 : index + direction;
        for (let tries = 0; tries < count && items[((target % count) + count) % count].disabled; tries++)
            target += direction;
        target = ((target % count) + count) % count;
        select(target);
        const radios = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="radio"]');
        radios?.[target]?.focus();
    };

    return (
        <div
            role="radiogroup"
            aria-label={ariaLabel}
            aria-disabled={disabled || undefined}
            className={['glass-segmented', className].filter(Boolean).join(' ')}
            style={{...style, gridTemplateColumns: `repeat(${count}, 1fr)`}}
            onPointerMove={event => {
                const group = event.currentTarget;
                if (!group.hasPointerCapture(event.pointerId)) return;
                const rect = group.getBoundingClientRect();
                const index = (event.clientX - rect.left - 2) * count / (rect.width - 4) - .5;
                setDrag(Math.max(0, Math.min(index, count - 1)));
            }}
            onLostPointerCapture={() => setDrag(null)}
            onPointerDown={event => {
                if (!disabled && event.isPrimary && event.button === 0 &&
                    (event.target as Element).closest('button:enabled')) {
                    event.currentTarget.setPointerCapture(event.pointerId);
                }
            }}
            onPointerUp={event => {
                const group = event.currentTarget;
                if (!group.hasPointerCapture(event.pointerId)) return;
                const radio = document.elementFromPoint(event.clientX, event.clientY)?.closest('button:enabled');
                if (radio && group.contains(radio)) select(Number(radio.getAttribute('data-index')));
            }}
        >
            <GlassSurface variant="trim" />
            <span aria-hidden="true" className="segment-lens" data-dragging={drag !== null || undefined}
                style={{width: `calc((100% - 4px) / ${count})`, transform: `translateX(${100 * (drag ?? activeIndex)}%)`}}>
                <GlassSurface variant="lens" />
            </span>
            {items.map((item, index) => {
                const selected = item.value === current;
                return (
                    <button
                        data-index={index}
                        key={item.value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        tabIndex={selected ? 0 : -1}
                        disabled={disabled || item.disabled}
                        className="glass-segmented__item"
                        data-selected={selected ? '' : undefined}
                        onClick={(event) => {
                            if (event.detail === 0) select(index);
                        }}
                        onKeyDown={(event) => onKeyDown(event, index)}
                    >
                        {item.label}
                    </button>
                );
            })}
            {name !== undefined && current !== undefined && <input type="hidden" name={name} value={current} />}
        </div>
    );
}

'use client';

import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { clampGain, formatDb, type SafeRange } from '@/lib/model';
import { pointerFocus, pointerFocusClass, shadowSmall } from '@/components/ui';

/*
 * The Break it volume slider (SPEC sections 6 and 11): a classic track. A thin rail fills with ink
 * from the left (quietest) up to a round knob, and a notch marks 0 dB, the original volume. The
 * rail is inset by the knob's radius, so at either end the knob still sits fully on the rail.
 * It reports every 0.5 dB step while dragging, so the audio, bars and chart move together.
 * Arrows step 0.5 dB, Shift+arrow 5 dB, Home/End jump to the ends.
 *
 * Below 768px the slider takes its own line (the bench puts the readout and buttons under it),
 * so the end labels always have room.
 */
export default function VolumeSlider({
    value,
    range,
    onChange,
}: {
    value: number;
    range: SafeRange;
    onChange: (gainDb: number) => void;
}) {
    const rail = useRef<HTMLDivElement>(null);
    const [dragging, setDragging] = useState(false);
    const span = range.max - range.min;
    const at = (db: number) => ((db - range.min) / span) * 100;
    const knob = at(value);
    const zero = at(0);

    function fromPointer(e: PointerEvent) {
        const rect = rail.current!.getBoundingClientRect();
        const fraction = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
        return clampGain(range, range.min + fraction * span);
    }

    function set(db: number) {
        const next = clampGain(range, db);
        if (next !== value) onChange(next);
    }

    function onKeyDown(e: KeyboardEvent) {
        const step = e.shiftKey ? 5 : range.step;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') set(value + step);
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') set(value - step);
        else if (e.key === 'Home') set(range.min);
        else if (e.key === 'End') set(range.max);
        else return;
        e.preventDefault();
    }

    return (
        <div className='w-full min-w-0 md:w-auto md:flex-1'>
            <div
                role='slider'
                tabIndex={0}
                aria-label='Volume'
                aria-valuemin={range.min}
                aria-valuemax={range.max}
                aria-valuenow={value}
                aria-valuetext={formatDb(value)}
                onKeyDown={onKeyDown}
                onBlur={pointerFocus.onBlur}
                onPointerDown={(e) => {
                    pointerFocus.onPointerDown(e);
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setDragging(true);
                    set(fromPointer(e));
                }}
                onPointerMove={(e) => {
                    if (dragging) set(fromPointer(e));
                }}
                onPointerUp={() => setDragging(false)}
                onPointerCancel={() => setDragging(false)}
                className={`relative h-14 cursor-pointer touch-none rounded-full px-4 select-none ${pointerFocusClass}`}
            >
                <div ref={rail} className='relative h-full'>
                    <div aria-hidden className='absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-rule' />
                    <div
                        aria-hidden
                        className='absolute top-1/2 left-0 h-2 -translate-y-1/2 rounded-full bg-ink'
                        style={{ width: `${knob}%` }}
                    />
                    {range.max > 0 && (
                        <div
                            aria-hidden
                            className='absolute top-1/2 h-6 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink'
                            style={{ left: `${zero}%` }}
                        />
                    )}
                    <div
                        aria-hidden
                        className={`absolute top-1/2 size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-ink bg-(--ground) transition-[background-color] duration-700 ease-out-expo ${shadowSmall}`}
                        style={{ left: `${knob}%` }}
                    />
                </div>
            </div>
            <div aria-hidden className='type-mono relative mx-4 mt-1.5 h-5 text-ink-2'>
                <span className='absolute left-0 whitespace-nowrap'>{formatDb(range.min)}</span>
                {/* The 0 label only when it clears both end labels; the notch always shows. */}
                {range.max > 0 && zero > 20 && zero < 75 && (
                    <span className='absolute -translate-x-1/2' style={{ left: `${zero}%` }}>
                        0
                    </span>
                )}
                <span className='absolute right-0 whitespace-nowrap'>{formatDb(range.max)}</span>
            </div>
        </div>
    );
}

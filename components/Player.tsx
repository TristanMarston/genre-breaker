'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { getDuration, getPosition, seek, toggle, usePlayback } from '@/lib/audio';
import { model } from '@/lib/data';
import { pointerFocus, pointerFocusClass, pressable, shadowSmall } from '@/components/ui';

/*
 * The excerpt player shared by /play and /results: a round Play/Pause button and a time slider of
 * the same height, then the excerpt's length. Only one excerpt plays at a time (lib/audio.ts), so
 * starting one player stops any other.
 */

/** Every app excerpt's length (model.json meta); shown before the audio has loaded. */
const CLIP_SECONDS = model.meta.excerptSeconds;

const AUDIO_ERROR = "This excerpt didn't load. Press Play to try again.";

const SIZES = {
    lg: { button: 'size-14', icon: 'size-6', track: 'h-14' },
    sm: { button: 'size-10', icon: 'size-4.5', track: 'h-10' },
} as const;

export default function Player({
    url,
    size = 'lg',
    name = 'excerpt',
    autoFocus = false,
    loop = false,
}: {
    url: string;
    size?: keyof typeof SIZES;
    /** Spoken in labels: "Play excerpt 4". */
    name?: string;
    autoFocus?: boolean;
    /** Loop until paused (Break it). */
    loop?: boolean;
}) {
    const playback = usePlayback();
    const mine = playback.url === url;
    const status = mine ? playback.status : 'idle';
    const loaded = mine && (status === 'playing' || status === 'paused' || status === 'ended');
    const duration = loaded ? getDuration() : CLIP_SECONDS;

    // While playing, follow the audio every frame; otherwise read the resting position.
    const [livePosition, setLivePosition] = useState(0);
    useEffect(() => {
        if (status !== 'playing') return;
        let frame = requestAnimationFrame(function tick() {
            setLivePosition(getPosition());
            frame = requestAnimationFrame(tick);
        });
        return () => cancelAnimationFrame(frame);
    }, [status]);
    const position =
        status === 'playing' ? livePosition : status === 'paused' ? getPosition() : status === 'ended' ? duration : 0;

    const verb = status === 'playing' ? 'Pause' : status === 'loading' ? 'Loading' : 'Play';
    const s = SIZES[size];

    return (
        <div>
            <div className='flex items-center gap-3'>
                <button
                    type='button'
                    autoFocus={autoFocus}
                    aria-label={`${verb} ${name}`}
                    onClick={() => toggle(url, { loop })}
                    {...pointerFocus}
                    className={`flex ${s.button} shrink-0 items-center justify-center rounded-full select-none ${pressable} ${shadowSmall} ${pointerFocusClass}`}
                >
                    <PlayIcon status={status} className={s.icon} />
                </button>
                <TimeSlider
                    position={position}
                    duration={duration}
                    enabled={loaded}
                    name={name}
                    className={s.track}
                />
                <span className='type-mono shrink-0 text-ink-2'>{Math.round(duration)} sec</span>
            </div>
            {status === 'error' && (
                <p role='alert' className='type-body mt-3'>
                    {AUDIO_ERROR}
                </p>
            )}
        </div>
    );
}

function PlayIcon({ status, className }: { status: string; className: string }) {
    if (status === 'loading') {
        return (
            <svg aria-hidden viewBox='0 0 24 24' className={`${className} animate-spin motion-reduce:animate-none`} fill='none'>
                <circle cx='12' cy='12' r='8' stroke='currentColor' strokeOpacity='0.3' strokeWidth='2.5' />
                <path d='M20 12a8 8 0 0 0-8-8' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' />
            </svg>
        );
    }
    return (
        <svg aria-hidden viewBox='0 0 24 24' className={className} fill='currentColor'>
            {status === 'playing' ? <path d='M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z' /> : <path d='M7.5 4.5v15l12-7.5z' />}
        </svg>
    );
}

/**
 * The excerpt's time as a full-height pill that fills with ink. Drag or click to move (the jump
 * happens on release); arrow keys step 1 s, Home and End jump to the ends. Inert until the excerpt
 * has been played once.
 */
function TimeSlider({
    position,
    duration,
    enabled,
    name,
    className,
}: {
    position: number;
    duration: number;
    enabled: boolean;
    name: string;
    className: string;
}) {
    const track = useRef<HTMLDivElement>(null);
    const [dragging, setDragging] = useState<number | null>(null);
    const shown = dragging ?? position;
    const fraction = duration > 0 ? Math.min(shown / duration, 1) : 0;

    function at(e: PointerEvent) {
        const rect = track.current!.getBoundingClientRect();
        return Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1) * duration;
    }

    function onKeyDown(e: KeyboardEvent) {
        if (!enabled) return;
        const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
        if (step !== undefined) seek(position + step);
        else if (e.key === 'Home') seek(0);
        else if (e.key === 'End') seek(duration);
        else return;
        e.preventDefault();
    }

    return (
        <div
            ref={track}
            role='slider'
            tabIndex={enabled ? 0 : -1}
            aria-label={`Position in ${name}`}
            aria-disabled={!enabled}
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(shown)}
            aria-valuetext={`${Math.round(shown)} of ${Math.round(duration)} seconds`}
            onKeyDown={onKeyDown}
            onBlur={pointerFocus.onBlur}
            onPointerDown={(e) => {
                pointerFocus.onPointerDown(e);
                if (!enabled) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                setDragging(at(e));
            }}
            onPointerMove={(e) => {
                if (dragging !== null) setDragging(at(e));
            }}
            onPointerUp={(e) => {
                if (dragging === null) return;
                seek(at(e));
                setDragging(null);
            }}
            onPointerCancel={() => setDragging(null)}
            className={`relative ${className} min-w-0 flex-1 touch-none overflow-hidden rounded-full border-[1.5px] border-ink bg-(--ground) transition-[background-color] duration-700 ease-out-expo select-none ${pointerFocusClass} ${
                enabled ? 'cursor-pointer' : 'cursor-default'
            }`}
        >
            <div aria-hidden className='absolute inset-y-0 left-0 bg-ink' style={{ width: `${fraction * 100}%` }} />
        </div>
    );
}

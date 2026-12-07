'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { preload, stop, toggle } from '@/lib/audio';
import { ROUND_SIZE, useGame } from '@/lib/game';
import type { Clip } from '@/lib/data';
import {
    genreColor,
    groundClass,
    groundStyle,
    pressable,
    pointerFocus,
    pointerFocusClass,
    pressableDisabled,
    shadowLarge,
    shadowSmall,
} from '@/components/ui';
import Player from '@/components/Player';
import { GENRE_KEYS, LOCK_IN, PROMPT } from './metadata';

/*
 * The quiz (/play, SPEC section 7). One excerpt at a time: progress, Play and a time slider,
 * ten genre buttons, and Lock in answer. The page is unlit until the listener picks a genre, then
 * takes that genre's colour; locking fades it back to unlit for the next excerpt. Nothing from the
 * labels or the machine appears here, and the clip id (which contains the label) is never shown.
 *
 * Keys (SPEC section 11): Space plays or pauses, 1-9 and 0 pick genres, Enter locks in.
 */

type Selection = { clipId: string; genre: number };

export default function Play({ genres }: { genres: string[] }) {
    const router = useRouter();
    const game = useGame();
    const { hydrated, round, isComplete, currentClip: clip, currentIndex, nextClip, startRound, lockAnswer } = game;

    // Selection belongs to one excerpt: a pick for an earlier clip simply stops counting.
    const [selection, setSelection] = useState<Selection | null>(null);
    const selected = clip && selection?.clipId === clip.id ? selection.genre : null;

    // No round yet: start one (audio starts on the first Play). A finished round goes to the reveal.
    useEffect(() => {
        if (!hydrated) return;
        if (!round) startRound();
        else if (isComplete) router.replace('/results');
    }, [hydrated, round, isComplete, startRound, router]);

    // Leaving the page silences it.
    useEffect(() => () => stop(), []);

    // Fetch the current excerpt and the next one ahead of their Play press.
    useEffect(() => {
        if (clip) preload(clip.audio);
        if (nextClip) preload(nextClip.audio);
    }, [clip, nextClip]);

    function pick(genre: number) {
        if (clip) setSelection({ clipId: clip.id, genre });
    }

    function lockIn() {
        if (!clip || selected === null) return;
        stop();
        lockAnswer(clip.id, selected);
    }

    // Global shortcuts. Space and Enter are taken over even on a focused button, so they always
    // mean play/pause and lock in.
    useEffect(() => {
        if (!clip) return;
        const url = clip.audio;
        function onKeyDown(e: globalThis.KeyboardEvent) {
            if (e.metaKey || e.ctrlKey || e.altKey) return;
            if (e.key === ' ') {
                e.preventDefault();
                if (!e.repeat) toggle(url);
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (!e.repeat) lockIn();
            } else {
                const genre = GENRE_KEYS.indexOf(e.key as (typeof GENRE_KEYS)[number]);
                if (genre !== -1 && genre < genres.length) pick(genre);
            }
        }
        function onKeyUp(e: globalThis.KeyboardEvent) {
            if (e.key === ' ') e.preventDefault(); // stops a focused button "clicking" on release
        }
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('keyup', onKeyUp);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
        };
    });

    const ground = selected === null ? 'var(--color-unlit)' : genreColor(genres[selected]);
    const answered = round ? Object.keys(round.answers).length : 0;
    const position = currentIndex === -1 ? answered : currentIndex + 1;

    return (
        <div style={groundStyle(ground)} className={groundClass}>
            <header className='mx-auto w-full max-w-280 px-4 pt-6 md:px-10'>
                <div className='flex items-baseline justify-between gap-4'>
                    <p className='font-display text-lg font-extrabold tracking-[-0.01em] [font-stretch:125%]'>
                        Genre Breaker
                    </p>
                    <p className='type-label' aria-live='polite'>
                        {clip ? `${position} of ${ROUND_SIZE}` : ''}
                    </p>
                </div>
                <Progress done={answered} current={clip ? currentIndex : -1} />
            </header>

            <main className='mx-auto w-full max-w-200 flex-1 px-4 pt-10 pb-10 md:px-10 md:pt-14'>
                <h1 className='type-title text-balance'>{PROMPT}</h1>

                {clip && (
                    <Question
                        key={clip.id}
                        clip={clip}
                        genres={genres}
                        selected={selected}
                        focusPlay={currentIndex > 0}
                        onPick={pick}
                        onLockIn={lockIn}
                    />
                )}
            </main>
        </div>
    );
}

/* ------------------------------------------------------------------ progress */

/** Ten equal segments: answered ones solid ink, the current one outlined, the rest faint. */
function Progress({ done, current }: { done: number; current: number }) {
    return (
        <ol aria-hidden className='mt-3 grid grid-cols-10 gap-1'>
            {Array.from({ length: ROUND_SIZE }, (_, i) => (
                <li
                    key={i}
                    className={`h-2 rounded-full transition-colors duration-300 ease-out-expo motion-reduce:transition-none ${
                        i < done ? 'bg-ink' : i === current ? 'ring-[1.5px] ring-ink ring-inset' : 'bg-rule'
                    }`}
                />
            ))}
        </ol>
    );
}

/* ------------------------------------------------------------------ one excerpt */

function Question({
    clip,
    genres,
    selected,
    focusPlay,
    onPick,
    onLockIn,
}: {
    clip: Clip;
    genres: string[];
    selected: number | null;
    focusPlay: boolean;
    onPick: (genre: number) => void;
    onLockIn: () => void;
}) {
    return (
        <>
            <div className='mt-6'>
                <Player url={clip.audio} autoFocus={focusPlay} />
            </div>

            <div role='group' aria-label='Genres' className='mt-10 grid grid-cols-2 gap-2.5 sm:grid-cols-5'>
                {genres.map((g, i) => (
                    <button
                        key={g}
                        type='button'
                        aria-pressed={selected === i}
                        onClick={() => onPick(i)}
                        {...pointerFocus}
                        className={`group flex h-12 items-center gap-2 rounded-full px-3.5 text-control font-bold sm:h-14 ${pressable} ${shadowSmall} aria-pressed:translate-x-[3px] aria-pressed:translate-y-[3px] aria-pressed:bg-ink aria-pressed:text-(color:--ground) aria-pressed:shadow-none aria-pressed:hover:translate-x-[3px] aria-pressed:hover:translate-y-[3px] aria-pressed:hover:shadow-none ${pointerFocusClass}`}
                    >
                        <span
                            aria-hidden
                            className='size-3 shrink-0 rounded-full ring-[1.5px] ring-ink group-aria-pressed:ring-(color:--ground)'
                            style={{ background: genreColor(g) }}
                        />
                        <span className='truncate'>{g}</span>
                        {GENRE_KEYS[i] && (
                            <kbd className='type-mono ml-auto hidden font-normal text-ink-2 group-aria-pressed:text-(color:--ground) min-[730px]:inline'>
                                {GENRE_KEYS[i]}
                            </kbd>
                        )}
                    </button>
                ))}
            </div>

            <button
                type='button'
                disabled={selected === null}
                onClick={onLockIn}
                className={`type-heading mt-10 flex min-h-14 w-full items-center justify-center rounded-full px-8 ${pressable} ${shadowLarge} ${pressableDisabled}`}
            >
                <span className='pt-1'>{LOCK_IN}</span>
            </button>
        </>
    );
}

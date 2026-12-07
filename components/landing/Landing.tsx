'use client';

import { useEffect, useState, useSyncExternalStore, type CSSProperties } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { unlockAudio } from '@/lib/audio';
import { useGame } from '@/lib/game';
import { COURSE, CYCLE_MS, HEADPHONES, LINKS, STEPS } from './metadata';

/*
 * The landing page (/). The whole ground steps through the ten genre colours, and a strip of the
 * ten genres near the bottom shows whose turn it is. Only the Pause colors button stops it; with
 * reduced motion the page sits still on unlit and no genre is lit.
 *
 * Layout: title and steps at the top; Start, the genre strip and the footer row pinned to the
 * bottom. On desktop (1280 × 720 and up) it is one screen with no scroll; on phones the page
 * scrolls, but Start always lands on the first screen because it comes straight after the steps.
 */

const genreColor = (genre: string) => `var(--color-genre-${genre})`;

/* Buttons: 1.5px ink border on the page colour, with an offset ink shadow they press into. */
const pressable =
    'cursor-pointer border-[1.5px] border-ink bg-(--ground) transition-[box-shadow,translate,background-color] duration-300 ease-out-expo hover:-translate-x-px hover:-translate-y-px active:translate-x-[3px] active:translate-y-[3px] active:shadow-none motion-reduce:transition-none';
const shadowLarge = 'shadow-[4px_4px_0_var(--color-ink)] hover:shadow-[5px_5px_0_var(--color-ink)]';
const shadowSmall = 'shadow-[3px_3px_0_var(--color-ink)] hover:shadow-[4px_4px_0_var(--color-ink)]';

/* ------------------------------------------------------------------ page */

export default function Landing({ genres }: { genres: string[] }) {
    const reduced = useReducedMotion();
    const [paused, setPaused] = useState(false);
    const index = useTicker(genres.length, CYCLE_MS, !reduced && !paused);
    const lit = reduced ? null : genres[index];

    return (
        <div
            style={{ '--ground': lit ? genreColor(lit) : 'var(--color-unlit)' } as CSSProperties}
            className='flex flex-1 flex-col bg-(--ground) text-ink transition-colors duration-700 ease-out-expo selection:bg-ink selection:text-(color:--ground) motion-reduce:transition-none'
        >
            <main className='mx-auto w-full max-w-280 px-4 pt-12 md:px-10 md:pt-20'>
                <h1 className='type-display text-balance'>Genre Breaker</h1>

                <ol className='mt-6 grid gap-5 border-t-2 border-ink pt-6 md:mt-10 md:grid-cols-3 md:gap-10'>
                    {STEPS.map((step, i) => (
                        <li key={step} className='flex items-start gap-3'>
                            <span
                                aria-hidden
                                className='flex size-7 shrink-0 items-center justify-center rounded-full font-display text-sm leading-none font-bold ring-[1.5px] ring-ink'
                            >
                                {i + 1}
                            </span>
                            <p className='type-body'>{step}</p>
                        </li>
                    ))}
                </ol>
            </main>

            <div className='mx-auto mt-auto w-full max-w-280 px-4 pt-10 pb-6 md:px-10 md:pt-14'>
                <StartButton />
                <p className='type-label mt-3 text-center font-normal text-ink-2'>{HEADPHONES}</p>

                <GenreStrip genres={genres} lit={lit} />

                <footer className='mt-5 grid gap-4 border-t border-rule pt-4 md:grid-cols-[1fr_auto] md:items-center'>
                    <p className='type-label font-normal text-ink-2'>{COURSE}</p>
                    <div className='flex flex-wrap items-center gap-x-7 gap-y-3'>
                        <SiteLinks />
                        {!reduced && <PauseButton paused={paused} onToggle={() => setPaused((p) => !p)} />}
                    </div>
                </footer>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ parts */

/** Unlocks audio inside the click, starts a fresh round and goes to the quiz. */
function StartButton() {
    const router = useRouter();
    const { startRound } = useGame();

    function start() {
        try {
            unlockAudio().catch(() => {});
        } catch {
            // No Web Audio: the quiz's first Play button retries and reports the problem.
        }
        startRound();
        router.push('/play');
    }

    return (
        <button
            type='button'
            onClick={start}
            className={`group type-heading flex min-h-14 w-full items-center justify-center gap-3 rounded-full px-8 ${pressable} ${shadowLarge}`}
        >
            <span className='pt-1'>Start</span>
            <svg
                aria-hidden
                viewBox='0 0 20 20'
                className='size-5 transition-transform duration-300 ease-out-expo group-hover:translate-x-1 motion-reduce:transition-none'
                fill='none'
                stroke='currentColor'
                strokeWidth='2.25'
                strokeLinecap='round'
                strokeLinejoin='round'
            >
                <path d='M3.5 10h12.5M11 4.5 16.5 10 11 15.5' />
            </svg>
        </button>
    );
}

function PauseButton({ paused, onToggle }: { paused: boolean; onToggle: () => void }) {
    return (
        <button
            type='button'
            onClick={onToggle}
            className={`inline-flex min-h-10 items-center gap-2 rounded-full px-3.5 text-[0.9375rem] font-bold ${pressable} ${shadowSmall}`}
        >
            <svg aria-hidden viewBox='0 0 16 16' className='size-3.5' fill='currentColor'>
                {paused ? <path d='M4 2.5v11l9.5-5.5z' /> : <path d='M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z' />}
            </svg>
            {paused ? 'Play colors' : 'Pause colors'}
        </button>
    );
}

/*
 * The ten genres as equal boxes: 1 × 10 from 1024px, 2 × 5 from 480px, 5 × 2 below.
 * Decorative (the page's colour is atmosphere, not information), so hidden from screen readers.
 */
function GenreStrip({ genres, lit }: { genres: string[]; lit: string | null }) {
    return (
        <ol aria-hidden className='mt-4 grid grid-cols-2 gap-1.5 min-[480px]:grid-cols-5 lg:grid-cols-10'>
            {genres.map((g) => {
                const on = g === lit;
                return (
                    <li
                        key={g}
                        className={`type-label flex h-9 items-center justify-center rounded-lg border-[1.5px] px-1 transition-colors duration-700 ease-out-expo motion-reduce:transition-none ${
                            on ? 'border-ink text-ink' : 'border-rule bg-unlit text-ink-2'
                        }`}
                        style={on ? { background: genreColor(g) } : undefined}
                    >
                        {g}
                    </li>
                );
            })}
        </ol>
    );
}

const linkClass =
    'font-bold underline decoration-1 underline-offset-[0.2em] transition-[text-decoration-thickness] hover:decoration-2';

function SiteLinks() {
    return (
        <nav aria-label='Site'>
            <ul className='flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem]'>
                {LINKS.map((l) => (
                    <li key={l.href}>
                        <Link href={l.href} className={linkClass}>
                            {l.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}

/* ------------------------------------------------------------------ hooks */

const REDUCED = '(prefers-reduced-motion: reduce)';

function subscribeReduced(onChange: () => void) {
    const query = matchMedia(REDUCED);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
}

function useReducedMotion() {
    return useSyncExternalStore(subscribeReduced, () => matchMedia(REDUCED).matches, () => false);
}

/** Counts 0, 1, 2 … length − 1 and wraps, one step every `ms` while `running`. */
function useTicker(length: number, ms: number, running: boolean) {
    const [tick, setTick] = useState(0);
    useEffect(() => {
        if (!running) return;
        const id = setInterval(() => setTick((t) => (t + 1) % length), ms);
        return () => clearInterval(id);
    }, [length, ms, running]);
    return tick;
}

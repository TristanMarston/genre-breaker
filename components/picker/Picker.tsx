'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { breakClips, model } from '@/lib/data';
import { formatPercent, predict } from '@/lib/model';
import { useGame } from '@/lib/game';
import { genreColor, groundClass, groundStyle, pressable, shadowSmall } from '@/components/ui';
import { BACK_TO_RESULTS, CUE, INTRO, LABELED, MACHINE, TAKE_QUIZ, TITLE } from './metadata';

/*
 * The Break it picker (/break, SPEC section 7): the six Break it excerpts as genre tiles, sorted by
 * the machine's confidence at 0 dB, highest first, so the first thing tried is the machine at its
 * most certain. Each tile is a link to its bench. Works without the quiz; the header offers
 * "Back to your results" with a finished round and "Take the quiz" without one.
 */

const linkClass =
    'text-control font-bold underline decoration-1 underline-offset-[0.2em] transition-[text-decoration-thickness] hover:decoration-2';

export default function Picker({ genres }: { genres: string[] }) {
    const { hydrated, isComplete } = useGame();

    // The machine's answers at 0 dB, computed here like everywhere else (never stored).
    const cards = useMemo(
        () =>
            breakClips
                .map((clip) => ({ clip, machine: predict(model, clip.features) }))
                .sort((a, b) => b.machine.confidence - a.machine.confidence),
        [],
    );

    return (
        <div style={groundStyle('var(--color-unlit)')} className={groundClass}>
            <header className='mx-auto flex w-full max-w-280 flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 pt-6 md:px-10'>
                <Link href='/' className='font-display text-lg font-extrabold tracking-[-0.01em] [font-stretch:125%]'>
                    Genre Breaker
                </Link>
                {/* Until stored state is read, show neither link rather than the wrong one. */}
                {hydrated && (
                    <Link href={isComplete ? '/results' : '/'} className={linkClass}>
                        {isComplete ? BACK_TO_RESULTS : TAKE_QUIZ}
                    </Link>
                )}
            </header>

            <main className='mx-auto w-full max-w-280 px-4 pt-10 pb-16 md:px-10 md:pt-14'>
                <h1 className='type-title'>{TITLE}</h1>
                <p className='type-body mt-3 max-w-[62ch]'>{INTRO}</p>

                <ul className='mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3'>
                    {cards.map(({ clip, machine }) => {
                        const label = genres[clip.label];
                        return (
                            <li key={clip.id}>
                                <Link
                                    href={`/break/${clip.id}`}
                                    style={{ background: genreColor(label) }}
                                    className={`group flex h-full flex-col rounded-2xl p-4 sm:min-h-44 sm:p-5 ${pressable} ${shadowSmall}`}
                                >
                                    <span className='type-label text-ink-2'>{LABELED}</span>
                                    <span
                                        className='mt-1 font-display text-[clamp(2.25rem,5vw,3rem)] leading-none font-extrabold tracking-[-0.02em]'
                                        style={{ fontStretch: `${50 + machine.confidence * 100}%` }}
                                    >
                                        {label}
                                    </span>
                                    <span className='type-body mt-3'>
                                        {MACHINE(genres[machine.answer], formatPercent(machine.confidence))}
                                    </span>
                                    <span className='mt-auto flex items-center justify-end gap-1.5 pt-1 text-control font-bold sm:pt-4'>
                                        {CUE}
                                        <svg
                                            aria-hidden
                                            viewBox='0 0 20 20'
                                            className='size-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5 motion-reduce:transition-none'
                                            fill='none'
                                            stroke='currentColor'
                                            strokeWidth='2.25'
                                            strokeLinecap='round'
                                            strokeLinejoin='round'
                                        >
                                            <path d='M3.5 10h12.5M11 4.5 16.5 10 11 15.5' />
                                        </svg>
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </main>
        </div>
    );
}

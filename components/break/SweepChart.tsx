'use client';

import { useMemo } from 'react';
import { motion } from 'motion/react';
import { model } from '@/lib/data';
import { formatDb, formatPercent, prepareSweep, sweepAt } from '@/lib/model';
import { useTestSet } from '@/lib/useTestSet';
import { genreColor } from '@/components/ui';
import {
    RETRY,
    SWEEP_AT_ZERO,
    SWEEP_ERROR,
    SWEEP_EXCLUDED,
    SWEEP_INTRO,
    SWEEP_LOADING,
    SWEEP_SENTENCE,
    SWEEP_TITLE,
} from './metadata';

/*
 * The all-600 chart (SPEC section 6): at the slider's gain, the share of held-out excerpts the
 * machine answers as each genre, with a faint mark at each genre's 0 dB share. Driven by the same
 * slider value as the bench; one sweep is about 12,000 multiply-adds, cheap enough per step.
 */

const SPRING = { type: 'spring', stiffness: 260, damping: 30, mass: 0.8 } as const;

export default function SweepChart({ gainDb, genres }: { gainDb: number; genres: string[] }) {
    const state = useTestSet();
    const sweep = useMemo(() => (state.status === 'ready' ? prepareSweep(model, state.testSet) : null), [state]);
    const result = useMemo(() => (sweep ? sweepAt(model, sweep, gainDb) : null), [sweep, gainDb]);
    const n = sweep?.n ?? model.eval.testCount;
    // Scale bars to the largest share seen at 0 dB or now, so small genres stay readable.
    const scaleMax = result && sweep ? Math.max(...result.shares, ...sweep.shares0, 0.01) : 1;

    return (
        <section aria-labelledby='sweep-title'>
            <h2 id='sweep-title' className='type-heading'>
                {SWEEP_TITLE(n)}
            </h2>
            <p className='type-body mt-2 text-ink-2'>{SWEEP_INTRO}</p>

            {state.status === 'loading' && <p className='type-body mt-4'>{SWEEP_LOADING}</p>}
            {state.status === 'error' && (
                <p role='alert' className='type-body mt-4'>
                    {SWEEP_ERROR}{' '}
                    <button
                        type='button'
                        onClick={state.retry}
                        className='cursor-pointer font-bold underline decoration-1 underline-offset-[0.2em] hover:decoration-2'
                    >
                        {RETRY}
                    </button>
                </p>
            )}

            {result && sweep && (
                <>
                    <p className='type-body mt-4' aria-live='polite'>
                        {gainDb === 0
                            ? SWEEP_AT_ZERO(n)
                            : SWEEP_SENTENCE(
                                  formatDb(gainDb),
                                  formatPercent(result.changedShare),
                                  result.included,
                                  result.topDestination
                                      ? {
                                            genre: genres[result.topDestination.genre],
                                            share: formatPercent(result.topDestination.shareOfChanges),
                                        }
                                      : undefined,
                              )}
                    </p>

                    <ul className='mt-4 border-t-2 border-ink'>
                        {genres.map((g, i) => (
                            <li
                                key={g}
                                className='grid grid-cols-[6.5rem_minmax(0,1fr)_3rem] items-center gap-3 border-b border-rule py-1 text-control sm:grid-cols-[7.5rem_minmax(0,1fr)_3.5rem] sm:gap-4'
                            >
                                <span className='flex items-center gap-2'>
                                    <span
                                        aria-hidden
                                        className='size-3 shrink-0 rounded-full ring-[1.5px] ring-ink'
                                        style={{ background: genreColor(g) }}
                                    />
                                    {g}
                                </span>
                                <span aria-hidden className='relative h-3.5'>
                                    <motion.span
                                        className='absolute inset-y-0 left-0 rounded-r-[7px] bg-ink'
                                        initial={false}
                                        animate={{ width: `${((Math.max(result.shares[i], 0.002) / scaleMax) * 100).toFixed(2)}%` }}
                                        transition={SPRING}
                                    />
                                    <span
                                        className='absolute -inset-y-1 w-0.5 -translate-x-1/2 bg-ink/35'
                                        style={{ left: `${((sweep.shares0[i] / scaleMax) * 100).toFixed(2)}%` }}
                                    />
                                </span>
                                <span className='type-mono text-right'>{formatPercent(result.shares[i])}</span>
                            </li>
                        ))}
                    </ul>

                    {result.excluded > 0 && (
                        <p className='type-label mt-3 font-normal text-ink-2'>{SWEEP_EXCLUDED(result.excluded)}</p>
                    )}
                </>
            )}
        </section>
    );
}

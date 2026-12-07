'use client';

import { motion } from 'motion/react';
import { formatPercent } from '@/lib/model';
import { genreColor } from '@/components/ui';
import { TAGS } from './metadata';

/*
 * The machine's ten probabilities as ink bars that spring to each new value (SPEC section 10).
 * Rows keep one order for the whole visit, the 0 dB ranking, so each bar moves in place. The
 * top answer's row is bold. Small tags mark the label's genre and, if the listener answered this
 * excerpt in their round, their answer: inside the bar when it is wide enough, just past it if not.
 */

const SPRING = { type: 'spring', stiffness: 260, damping: 30, mass: 0.8 } as const;

/** Bars at least this wide hold their tags inside. */
const TAGS_INSIDE_FROM = 0.22;

export default function ProbabilityBars({
    genres,
    order,
    probs,
    answer,
    label,
    you,
}: {
    genres: string[];
    /** Genre indices, top to bottom. */
    order: number[];
    probs: number[];
    /** The current top answer (genre index). */
    answer: number;
    label: number;
    /** The listener's answer for this excerpt, if any. */
    you?: number;
}) {
    return (
        <ul className='border-t-2 border-ink'>
            {order.map((g) => {
                const p = probs[g];
                const tags = [g === label && TAGS.label, g === you && TAGS.you].filter(Boolean) as string[];
                const inside = p >= TAGS_INSIDE_FROM;
                return (
                    <li
                        key={g}
                        className={`grid grid-cols-[6.5rem_minmax(0,1fr)_3rem] items-center gap-3 border-b border-rule py-[3px] text-control sm:grid-cols-[7.5rem_minmax(0,1fr)_3.5rem] sm:gap-4 ${
                            g === answer ? 'font-bold' : 'font-normal'
                        }`}
                    >
                        <span className='flex items-center gap-2'>
                            <span
                                aria-hidden
                                className='size-3 shrink-0 rounded-full ring-[1.5px] ring-ink'
                                style={{ background: genreColor(genres[g]) }}
                            />
                            {genres[g]}
                        </span>
                        <span className='relative h-4.5'>
                            <motion.span
                                className='absolute inset-y-0 left-0 rounded-r-[7px] bg-ink'
                                initial={false}
                                animate={{ width: `${(Math.max(p, 0.004) * 100).toFixed(2)}%` }}
                                transition={SPRING}
                            >
                                {tags.length > 0 && (
                                    <span
                                        className={`absolute top-1/2 flex -translate-y-1/2 gap-1 whitespace-nowrap ${
                                            inside ? 'right-1.5' : 'left-[calc(100%+6px)]'
                                        }`}
                                    >
                                        {tags.map((t) => (
                                            <span
                                                key={t}
                                                className={`rounded-full px-1.5 text-[0.6875rem] leading-4 font-bold ring-1 ${
                                                    inside ? 'text-(color:--ground) ring-(color:--ground)' : 'text-ink ring-ink'
                                                }`}
                                            >
                                                {t}
                                            </span>
                                        ))}
                                    </span>
                                )}
                            </motion.span>
                        </span>
                        <span className='type-mono text-right'>{formatPercent(p)}</span>
                    </li>
                );
            })}
        </ul>
    );
}

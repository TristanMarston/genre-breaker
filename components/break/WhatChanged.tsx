'use client';

import { formatDelta, type WhatChanged as Changes } from '@/lib/model';
import { WHY_AT_ZERO, WHY_INTRO, WHY_SCORES, WHY_TITLE } from './metadata';

/*
 * The "What changed" panel (SPEC section 6): the three volume-sensitive measurements before and
 * after, how far each moved in training standard deviations, and what that did to the scores of
 * the genre that led at 0 dB and the genre that leads now.
 */

const value = (v: number) => v.toFixed(Math.abs(v) < 1 ? 3 : 1).replace('-', '−');

export default function WhatChanged({
    changes,
    genres,
    answer0,
    answer,
}: {
    changes: Changes;
    genres: string[];
    /** Top genre at 0 dB. */
    answer0: number;
    /** Top genre now. */
    answer: number;
}) {
    const atZero = changes.gainDb === 0;
    // Lead with whichever of the two gained more, so the sentence reads as cause and effect.
    const [first, second] =
        answer === answer0
            ? [answer0, undefined]
            : changes.dScore[answer] >= changes.dScore[answer0]
              ? [answer, answer0]
              : [answer0, answer];

    return (
        <section aria-labelledby='why-title'>
            <h2 id='why-title' className='type-heading'>
                {WHY_TITLE}
            </h2>
            <p className='type-body mt-2 text-ink-2'>{WHY_INTRO}</p>

            <table className='mt-4 w-full border-collapse text-control'>
                <thead>
                    <tr className='type-label text-left text-ink-2'>
                        <th scope='col' className='pr-3 pb-2 font-bold'>
                            Measurement
                        </th>
                        <th scope='col' className='pr-3 pb-2 text-right font-bold'>
                            At 0 dB
                        </th>
                        <th scope='col' className='pr-3 pb-2 text-right font-bold'>
                            Now
                        </th>
                        <th scope='col' className='pb-2 text-right font-bold'>
                            Moved
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {changes.features.map((f) => (
                        <tr key={f.name} className='border-t border-rule'>
                            <th scope='row' className='py-2 pr-3 text-left font-bold'>
                                {f.plainName}
                            </th>
                            <td className='type-mono py-2 pr-3 text-right'>{value(f.before)}</td>
                            <td className='type-mono py-2 pr-3 text-right'>{value(f.after)}</td>
                            <td className='type-mono py-2 text-right'>{formatDelta(f.dz)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <p className='type-body mt-4' aria-live='polite'>
                {atZero
                    ? WHY_AT_ZERO
                    : WHY_SCORES(
                          formatDelta(changes.dScore[first]),
                          genres[first],
                          second === undefined
                              ? undefined
                              : { delta: formatDelta(changes.dScore[second]), genre: genres[second] },
                      )}
            </p>
        </section>
    );
}

'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { setGainDb, stop } from '@/lib/audio';
import { breakClips, getClip, model } from '@/lib/data';
import { findFlip, formatDb, formatPercent, predict, safeRange, whatChanged } from '@/lib/model';
import { useGame } from '@/lib/game';
import Player from '@/components/Player';
import { genreColor, groundClass, groundStyle, pointerFocus, pointerFocusClass, pressable, pressableDisabled, shadowSmall } from '@/components/ui';
import ProbabilityBars from './ProbabilityBars';
import SweepChart from './SweepChart';
import VolumeSlider from './VolumeSlider';
import WhatChanged from './WhatChanged';
import { ALL_EXCERPTS, BACK_TO_RESULTS, FLIP, INSTRUCTION, MACHINE_SAYS, NO_HEADROOM, OTHER_LINK, OTHERS_TITLE, PAGE_TITLE, RESET, SHOW_ME } from './metadata';

/*
 * The Break it bench (/break/[clipId], SPEC section 7). One screen on desktop: the instruction,
 * the looping player, the machine's answer (its width follows its confidence), ten probability
 * bars that spring as the volume moves, and the volume slider with Reset and Show me. Below:
 * why it changed, the all-600 chart on the same slider, and the other excerpts.
 *
 * One gain drives everything: the audio's gain node, the features, the bars and the chart. The
 * page takes the colour of the machine's current answer, so the room changes when it does.
 * R resets to 0 dB (SPEC section 11).
 */

const linkClass = 'text-control font-bold underline decoration-1 underline-offset-[0.2em] transition-[text-decoration-thickness] hover:decoration-2';

export default function Bench({ clipId, genres }: { clipId: string; genres: string[] }) {
    const clip = getClip(clipId)!;
    const range = useMemo(() => safeRange(model, clip.peakDb), [clip]);
    const base = useMemo(() => predict(model, clip.features), [clip]);
    const flip = useMemo(() => findFlip(model, clip.features, range), [clip, range]);
    // The rows keep the 0 dB ranking for the whole visit, so every bar moves in place.
    const order = useMemo(
        () =>
            base.probs
                .map((p, g) => ({ p, g }))
                .sort((a, b) => b.p - a.p)
                .map((r) => r.g),
        [base],
    );

    const [gain, setGain] = useState(0);
    const now = useMemo(() => predict(model, clip.features, gain), [clip, gain]);
    const changes = useMemo(() => whatChanged(model, clip.features, gain), [clip, gain]);

    // The listener's answer shows only when a finished round in this tab contains this excerpt.
    const { round, isComplete } = useGame();
    const you = isComplete && round ? round.answers[clip.id] : undefined;

    function changeGain(db: number) {
        setGain(db);
        setGainDb(db);
    }

    // Start at 0 dB; leaving silences the page and puts the volume back for the other routes.
    useEffect(() => {
        setGainDb(0, { immediate: true });
        return () => {
            stop();
            setGainDb(0, { immediate: true });
        };
    }, []);

    useEffect(() => {
        function onKeyDown(e: KeyboardEvent) {
            if (e.metaKey || e.ctrlKey || e.altKey || e.key.toLowerCase() !== 'r') return;
            setGain(0);
            setGainDb(0);
        }
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    const label = genres[clip.label];
    const flipped = now.answer !== base.answer;
    const n = model.eval.testCount;
    const message = flipped
        ? now.answer === clip.label
            ? FLIP.toLabel(label)
            : FLIP.other(genres[now.answer])
        : base.answer === clip.label
          ? INSTRUCTION.agrees(label, formatPercent(base.confidence), n)
          : INSTRUCTION.disagrees(label, genres[base.answer], formatPercent(base.confidence), n);

    const others = breakClips.filter((c) => c.id !== clip.id);

    return (
        <div style={groundStyle(genreColor(genres[now.answer]))} className={groundClass}>
            <header className='mx-auto flex w-full max-w-280 flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 pt-6 md:px-10'>
                <Link href='/' className='font-display text-lg font-extrabold tracking-[-0.01em] [font-stretch:125%]'>
                    Genre Breaker
                </Link>
                <nav aria-label='Break it'>
                    <ul className='flex flex-wrap gap-x-6 gap-y-1'>
                        {isComplete && (
                            <li>
                                <Link href='/results' className={linkClass}>
                                    {BACK_TO_RESULTS}
                                </Link>
                            </li>
                        )}
                        <li>
                            <Link href='/break' className={linkClass}>
                                {ALL_EXCERPTS}
                            </Link>
                        </li>
                    </ul>
                </nav>
            </header>

            <main className='mx-auto w-full max-w-280 px-4 pt-8 md:px-10'>
                <h1 className='type-heading'>{PAGE_TITLE}</h1>
                <p key={message} aria-live='polite' className='type-body mt-2 animate-rise motion-reduce:animate-none md:min-h-[3.1em]'>
                    {message}
                </p>

                <div className='mt-4'>
                    <Player url={clip.audio} loop name='excerpt' />
                </div>

                <div className='mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1'>
                    <p className='type-label text-ink-2'>{MACHINE_SAYS}</p>
                    <p
                        key={now.answer}
                        className='type-title animate-rise transition-[font-stretch] duration-700 ease-out-expo motion-reduce:animate-none motion-reduce:transition-none'
                        style={{ fontStretch: `${50 + now.confidence * 100}%` }}
                    >
                        {genres[now.answer]}
                    </p>
                    <p className='type-readout'>{formatPercent(now.confidence)} sure</p>
                </div>

                <div className='mt-2'>
                    <ProbabilityBars genres={genres} order={order} probs={now.probs} answer={now.answer} label={clip.label} you={you} />
                </div>

                {/* Below 768px the slider has its own line and the readout and buttons sit under it. */}
                <div className='mt-5 flex flex-wrap items-start gap-x-5 gap-y-2 md:flex-nowrap'>
                    <VolumeSlider value={gain} range={range} onChange={changeGain} />
                    <div className='flex min-h-14 w-full flex-wrap items-center gap-x-3 gap-y-2 md:w-auto md:shrink-0 md:flex-nowrap'>
                        <output aria-hidden className='type-readout mr-auto whitespace-nowrap md:mr-0 md:w-[6.75rem] md:text-right'>
                            {formatDb(gain)}
                        </output>
                        <button
                            type='button'
                            disabled={gain === 0}
                            onClick={() => changeGain(0)}
                            {...pointerFocus}
                            className={`inline-flex min-h-10 items-center rounded-full px-3.5 gap-1 text-control font-bold ${pressable} ${shadowSmall} ${pressableDisabled} ${pointerFocusClass}`}
                        >
                            {RESET.short}
                            <span className='max-[420px]:sr-only'>{RESET.rest}</span>
                        </button>
                        {flip && (
                            <button
                                type='button'
                                onClick={() => changeGain(flip.gainDb)}
                                {...pointerFocus}
                                className={`inline-flex min-h-10 items-center rounded-full px-3.5 text-control font-bold ${pressable} ${shadowSmall} ${pointerFocusClass}`}
                            >
                                {SHOW_ME}
                            </button>
                        )}
                    </div>
                </div>
                {range.max === 0 && <p className='type-label mt-1 font-normal text-ink-2'>{NO_HEADROOM}</p>}
            </main>

            <div className='mx-auto grid w-full max-w-280 gap-14 px-4 pt-20 pb-10 md:px-10 lg:grid-cols-2 lg:gap-16'>
                <WhatChanged changes={changes} genres={genres} answer0={base.answer} answer={now.answer} />
                <SweepChart gainDb={gain} genres={genres} />
            </div>

            <nav aria-labelledby='others-title' className='mx-auto w-full max-w-280 px-4 pt-6 pb-16 md:px-10'>
                <h2 id='others-title' className='type-heading'>
                    {OTHERS_TITLE}
                </h2>
                <ul className='mt-4 flex flex-wrap gap-3'>
                    {others.map((c) => (
                        <li key={c.id}>
                            <Link href={`/break/${c.id}`} className={`inline-flex min-h-10 items-center gap-2 rounded-full px-3.5 text-control font-bold ${pressable} ${shadowSmall}`}>
                                <span aria-hidden className='size-3 shrink-0 rounded-full ring-[1.5px] ring-ink' style={{ background: genreColor(genres[c.label]) }} />
                                {OTHER_LINK(genres[c.label])}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </div>
    );
}

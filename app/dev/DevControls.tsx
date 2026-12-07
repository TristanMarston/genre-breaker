'use client';

import { useEffect, useState } from 'react';
import { clips, getClip, model } from '@/lib/data';
import { getDuration, getPosition, play, setGainDb, stop, toggle, usePlayback } from '@/lib/audio';
import { summariseRound, useGame } from '@/lib/game';
import { clampGain, formatDb, predict, safeRange } from '@/lib/model';

/* Manual test panels for lib/audio.ts and lib/game.tsx. Replace with the component gallery later. */

const button =
    'inline-flex min-h-10 cursor-pointer items-center rounded-full border-[1.5px] border-ink px-3.5 font-bold hover:bg-ink/8 disabled:cursor-not-allowed disabled:opacity-50';

function AudioPanel() {
    const [clipId, setClipId] = useState(clips[0].id);
    const [gain, setGain] = useState(0);
    const [position, setPosition] = useState(0);
    const playback = usePlayback();
    const clip = getClip(clipId)!;
    const range = safeRange(model, clip.peakDb);
    const isThis = playback.url === clip.audio;

    // Stop audio when leaving the page, as every page that plays audio should.
    useEffect(() => stop, []);

    useEffect(() => {
        if (playback.status !== 'playing') return;
        let frame = requestAnimationFrame(function tick() {
            setPosition(getPosition());
            frame = requestAnimationFrame(tick);
        });
        return () => cancelAnimationFrame(frame);
    }, [playback.status]);

    const changeGain = (db: number) => {
        const next = clampGain(range, db);
        setGain(next);
        setGainDb(next);
    };

    return (
        <section aria-labelledby='audio-title' className='grid gap-4'>
            <h2 id='audio-title' className='type-heading'>
                Audio engine
            </h2>
            <label className='grid max-w-sm gap-1'>
                <span className='type-label'>Excerpt</span>
                <select
                    className='type-mono min-h-10 rounded-xl border-[1.5px] border-ink bg-transparent px-3'
                    value={clipId}
                    onChange={(e) => {
                        stop();
                        setGain(0);
                        setGainDb(0);
                        setClipId(e.target.value);
                    }}
                >
                    {clips.map((c) => (
                        <option key={c.id} value={c.id}>
                            {c.id} ({c.role})
                        </option>
                    ))}
                </select>
            </label>
            <div className='flex flex-wrap gap-2'>
                <button type='button' className={button} onClick={() => toggle(clip.audio)}>
                    Toggle (quiz)
                </button>
                <button type='button' className={button} onClick={() => void play(clip.audio, { loop: true, gainDb: gain })}>
                    Play looped (Break it)
                </button>
                <button type='button' className={button} onClick={stop}>
                    Stop
                </button>
            </div>
            <label className='grid max-w-xl gap-1'>
                <span className='type-label'>
                    Gain {formatDb(gain)} (safe range {formatDb(range.min)} to {formatDb(range.max)}); machine says{' '}
                    {model.genres[predict(model, clip.features, gain).answer]}
                </span>
                <input
                    type='range'
                    min={range.min}
                    max={range.max}
                    step={range.step}
                    value={gain}
                    aria-valuetext={formatDb(gain)}
                    onChange={(e) => changeGain(Number(e.target.value))}
                    className='accent-ink'
                />
            </label>
            <p className='type-mono' role='status'>
                status {isThis ? playback.status : 'idle'}
                {playback.loop && isThis ? ' (loop)' : ''} · {isThis ? position.toFixed(2) : '0.00'} / {isThis ? getDuration().toFixed(2) : '—'} s
                {playback.error && ` · ${playback.error}`}
            </p>
        </section>
    );
}

function GamePanel() {
    const game = useGame();
    const summary = game.isComplete && game.round ? summariseRound(game.round) : null;

    return (
        <section aria-labelledby='game-title' className='grid gap-4'>
            <h2 id='game-title' className='type-heading'>
                Quiz state
            </h2>
            <p className='type-mono'>
                hydrated {String(game.hydrated)} · round {game.round ? `${Object.keys(game.round.answers).length} / ${game.round.clipIds.length} locked` : 'none'}
                {' · '}current {game.currentClip?.id ?? '—'} · next {game.nextClip?.id ?? '—'} · complete {String(game.isComplete)}
            </p>
            <div className='flex flex-wrap gap-2'>
                <button type='button' className={button} onClick={game.startRound}>
                    Start new round
                </button>
                <button
                    type='button'
                    className={button}
                    disabled={!game.currentClip}
                    onClick={() =>
                        game.currentClip &&
                        game.lockAnswer(game.currentClip.id, Math.floor(Math.random() * model.genres.length))
                    }
                >
                    Lock a random answer
                </button>
            </div>
            {summary && (
                <p className='type-mono'>
                    You vs. the labels {summary.youVsLabel}/{summary.total} · Machine vs. the labels {summary.machineVsLabel}/
                    {summary.total} · You vs. the machine {summary.youVsMachine}/{summary.total}
                </p>
            )}
        </section>
    );
}

export default function DevControls() {
    return (
        <>
            <AudioPanel />
            <GamePanel />
        </>
    );
}

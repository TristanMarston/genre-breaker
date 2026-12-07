'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { stop, usePlayback } from '@/lib/audio';
import { summariseRound, useGame, type ResultRow } from '@/lib/game';
import Player from '@/components/Player';
import { genreColor, groundClass, groundStyle, pressable, pressableSolid, shadowSmall } from '@/components/ui';
import {
    BREAK_IT,
    BREAKDOWN_TITLE,
    CLOSING,
    COLUMNS,
    COMPARISONS,
    DIFFERS,
    HIDE_PROBS,
    LABEL_NOTE,
    MACHINE_BODY,
    MACHINE_HREF,
    MACHINE_LINK,
    MACHINE_TITLE,
    MATCHES,
    PLAY_AGAIN,
    PROBS_NOTE,
    SHOW_PROBS,
    TITLE,
    TRY_BREAK_IT,
} from './metadata';

/*
 * The reveal (/results, SPEC section 7). Three agreement sentences, each over a 10-segment bar in
 * quiz order (the columns line up, so one excerpt reads straight down), then one card per excerpt:
 * the player, You / Label / Machine, the machine's probabilities folded away, and a Break it link.
 * The machine's answers are computed here at 0 dB. The page is unlit, and takes the machine's
 * answer colour only while an excerpt is playing.
 */

/** The two closing actions share one size; only their look differs (solid primary, outlined secondary). */
const closingButton = 'inline-flex min-h-12 items-center justify-center rounded-full px-6 text-control font-bold';

const pct = (p: number) => (p < 0.005 ? '<1%' : `${Math.round(p * 100)}%`);

export default function Results({ genres }: { genres: string[] }) {
    const router = useRouter();
    const { hydrated, round, isComplete, startRound } = useGame();
    const summary = useMemo(() => (round && isComplete ? summariseRound(round) : null), [round, isComplete]);

    // An unfinished round has nothing to reveal yet.
    useEffect(() => {
        if (hydrated && !isComplete) router.replace('/play');
    }, [hydrated, isComplete, router]);

    // Leaving the page silences it.
    useEffect(() => () => stop(), []);

    const playback = usePlayback();
    const playing =
        playback.status === 'playing' ? summary?.rows.find((r) => r.clip.audio === playback.url) : undefined;
    const ground = playing ? genreColor(genres[playing.machine.answer]) : 'var(--color-unlit)';

    function playAgain() {
        stop();
        startRound();
        router.push('/play');
    }

    return (
        <div style={groundStyle(ground)} className={groundClass}>
            <header className='mx-auto flex w-full max-w-280 items-center justify-between gap-4 px-4 pt-6 md:px-10'>
                <Link href='/' className='font-display text-lg font-extrabold tracking-[-0.01em] [font-stretch:125%]'>
                    Genre Breaker
                </Link>
                <button
                    type='button'
                    onClick={playAgain}
                    className={`inline-flex min-h-10 items-center rounded-full px-3.5 text-control font-bold ${pressable} ${shadowSmall}`}
                >
                    {PLAY_AGAIN}
                </button>
            </header>

            <main className='mx-auto w-full max-w-200 flex-1 px-4 pt-10 pb-16 md:px-10 md:pt-14'>
                <h1 className='type-title text-balance'>{TITLE}</h1>

                {summary && (
                    <>
                        <Summary rows={summary.rows} />

                        <MachineNote />

                        <section aria-labelledby='breakdown-title' className='mt-14'>
                            <h2 id='breakdown-title' className='type-heading'>
                                {BREAKDOWN_TITLE}
                            </h2>
                            <ol className='mt-5 grid gap-4'>
                                {summary.rows.map((row, i) => (
                                    <ExcerptCard key={row.clip.id} row={row} number={i + 1} genres={genres} />
                                ))}
                            </ol>
                        </section>

                        <section className='mt-16 border-t-2 border-ink pt-8'>
                            <p className='type-body'>{CLOSING}</p>
                            <div className='mt-5 flex flex-wrap items-center gap-x-6 gap-y-4'>
                                <Link
                                    href='/break'
                                    className={`group ${closingButton} gap-2 ${pressableSolid}`}
                                >
                                    {TRY_BREAK_IT}
                                    <Arrow className='size-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5 motion-reduce:transition-none' />
                                </Link>
                                <button
                                    type='button'
                                    onClick={playAgain}
                                    className={`${closingButton} ${pressable} ${shadowSmall}`}
                                >
                                    {PLAY_AGAIN}
                                </button>
                            </div>
                        </section>
                    </>
                )}
            </main>
        </div>
    );
}

/* ------------------------------------------------------------------ summary */

/**
 * Three sentences, each beside (desktop) or above (phone) a bar of 10 segments. Every bar uses the
 * same 10-column grid, so segment n is excerpt n in all three and one excerpt reads straight down.
 * The excerpt numbers sit once above the bars and link to the cards.
 */
function Summary({ rows }: { rows: ResultRow[] }) {
    const total = rows.length;
    const segments = 'grid gap-1';
    const columns = { gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` };

    return (
        <section aria-label='Agreement' className='mt-8'>
            <div className='grid gap-x-8 md:grid-cols-[minmax(0,7fr)_minmax(0,6fr)] md:items-center'>
                <div className='max-md:hidden' />
                <ol className={segments} style={columns} aria-label='Excerpts'>
                    {rows.map((row, i) => (
                        <li key={row.clip.id} className='text-center'>
                            <a
                                href={`#excerpt-${i + 1}`}
                                className='type-mono inline-block min-w-6 rounded-sm text-ink-2 underline-offset-2 hover:text-ink hover:underline'
                            >
                                {i + 1}
                            </a>
                        </li>
                    ))}
                </ol>

                {COMPARISONS.map((c, i) => {
                    const agreed = rows.filter((r) => r[c.key]).length;
                    return (
                        <div key={c.key} className='contents'>
                            {/* The first two compare you; the last compares the machine with the labels. */}
                            {i === 2 && (
                                <div aria-hidden className='col-span-full mt-5 border-t-[1.5px] border-dashed border-ink' />
                            )}
                            <p className='type-body mt-5 md:mt-3'>
                                {c.before}{' '}
                                <strong className='font-bold whitespace-nowrap'>
                                    {agreed} of {total}
                                </strong>
                                {c.after}
                            </p>
                            <ol aria-hidden className={`${segments} mt-2 md:mt-3`} style={columns}>
                                {rows.map((r) => (
                                    <li
                                        key={r.clip.id}
                                        className={`h-3.5 rounded-full ${r[c.key] ? 'bg-ink' : 'ring-[1.5px] ring-rule ring-inset'}`}
                                    />
                                ))}
                            </ol>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------ what the machine is */

/**
 * A thought bubble under the summary, where "the machine" has just appeared: it answers the
 * question in place and links to /about for more (new tab, so the results stay put). Its tail of
 * two circles steps up toward the sentences. Static: it is already in view on first read.
 */
function MachineNote() {
    const surface = 'border-[1.5px] border-ink bg-ink/5';
    return (
        <aside aria-labelledby='machine-title' className='mt-8'>
            <div className={`rounded-2xl p-4 sm:p-5 ${surface}`}>
                <h2 id='machine-title' className='font-display text-lg leading-tight font-bold text-balance [font-stretch:110%]'>
                    {MACHINE_TITLE}
                </h2>
                <p className='type-body mt-1.5 max-w-[62ch]'>{MACHINE_BODY}</p>
                <a
                    href={MACHINE_HREF}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='mt-3 inline-flex min-h-10 items-center gap-1.5 text-control font-bold underline decoration-1 underline-offset-[0.2em] hover:decoration-2'
                >
                    {MACHINE_LINK}
                    <svg
                        aria-hidden
                        viewBox='0 0 16 16'
                        className='size-3.5'
                        fill='none'
                        stroke='currentColor'
                        strokeWidth='2'
                        strokeLinecap='round'
                        strokeLinejoin='round'
                    >
                        <path d='M5.5 3.5h7v7M12.5 3.5 4 12' />
                    </svg>
                    <span className='sr-only'> (opens in a new tab)</span>
                </a>
            </div>
        </aside>
    );
}

/* ------------------------------------------------------------------ one excerpt */

function ExcerptCard({ row, number, genres }: { row: ResultRow; number: number; genres: string[] }) {
    const [open, setOpen] = useState(false);
    const panelId = `probs-${number}`;
    const probs = row.machine.probs
        .map((p, g) => ({ genre: genres[g], p }))
        .sort((a, b) => b.p - a.p);

    return (
        <li id={`excerpt-${number}`} className='scroll-mt-6'>
            <article
                aria-label={`Excerpt ${number}`}
                className='overflow-hidden rounded-2xl border-[1.5px] border-ink'
            >
                <div className='flex items-center gap-4 p-4 sm:p-5'>
                    <p
                        aria-hidden
                        className='w-12 shrink-0 font-display text-2xl leading-none font-extrabold tracking-[-0.02em] [font-stretch:125%]'
                    >
                        #{number}
                    </p>
                    <div className='min-w-0 flex-1'>
                        <Player url={row.clip.audio} size='sm' name={`excerpt ${number}`} />
                    </div>
                </div>

                <dl className='grid gap-3 border-t border-rule p-4 sm:grid-cols-3 sm:gap-6 sm:p-5'>
                    <Answer title={COLUMNS.you} genre={genres[row.answer]} matches={row.youMatchLabel} />
                    <Answer title={COLUMNS.label} genre={genres[row.label]} note={LABEL_NOTE} />
                    <Answer
                        title={COLUMNS.machine}
                        genre={genres[row.machine.answer]}
                        detail={`${pct(row.machine.confidence)} sure`}
                        matches={row.machineMatchLabel}
                    />
                </dl>

                <div className='flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-rule px-4 py-3 sm:px-5'>
                    <button
                        type='button'
                        aria-expanded={open}
                        aria-controls={panelId}
                        onClick={() => setOpen((o) => !o)}
                        className='inline-flex min-h-10 cursor-pointer items-center gap-2 text-control font-bold'
                    >
                        <svg
                            aria-hidden
                            viewBox='0 0 16 16'
                            className={`size-4 transition-transform duration-300 ease-out-expo motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
                            fill='none'
                            stroke='currentColor'
                            strokeWidth='2'
                            strokeLinecap='round'
                            strokeLinejoin='round'
                        >
                            <path d='M3.5 6 8 10.5 12.5 6' />
                        </svg>
                        {open ? HIDE_PROBS : SHOW_PROBS}
                        <span className='sr-only'> for excerpt {number}</span>
                    </button>
                    <Link
                        href={`/break/${row.clip.id}`}
                        className='group inline-flex min-h-10 items-center gap-2 text-control font-bold underline decoration-1 underline-offset-[0.2em] hover:decoration-2'
                    >
                        {BREAK_IT}
                        <span className='sr-only'> excerpt {number}</span>
                        <Arrow className='size-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5 motion-reduce:transition-none' />
                    </Link>
                </div>

                {open && (
                    <div id={panelId} className='border-t border-rule p-4 sm:p-5'>
                        <p className='type-label font-normal text-ink-2'>{PROBS_NOTE}</p>
                        <ul className='mt-3 border-t-2 border-ink'>
                            {probs.map(({ genre, p }) => (
                                <li
                                    key={genre}
                                    className='grid grid-cols-[6.5rem_minmax(0,1fr)_3rem] items-center gap-3 border-b border-rule py-1.5 text-control font-bold sm:grid-cols-[7rem_minmax(0,1fr)_3.25rem] sm:gap-4'
                                >
                                    <span className='flex items-center gap-2'>
                                        <Chip genre={genre} />
                                        {genre}
                                    </span>
                                    <span aria-hidden className='h-3.5'>
                                        <span
                                            className='block h-full rounded-r-[7px] bg-ink'
                                            style={{ width: `${Math.max(p, 0.004) * 100}%` }}
                                        />
                                    </span>
                                    <span className='type-mono text-right'>{pct(p)}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </article>
        </li>
    );
}

/** One column of a card: who answered, the genre, and (for You and Machine) whether it matches the label. */
function Answer({
    title,
    genre,
    detail,
    note,
    matches,
}: {
    title: string;
    genre: string;
    detail?: string;
    note?: string;
    matches?: boolean;
}) {
    return (
        <div className='grid grid-cols-[4.5rem_minmax(0,1fr)] content-start gap-x-3 gap-y-1 sm:grid-cols-1 sm:gap-1.5'>
            <dt className='type-label pt-0.5 text-ink-2 sm:pt-0'>{title}</dt>
            <dd className='flex flex-wrap items-center gap-x-2 text-control font-bold'>
                <Chip genre={genre} />
                <span>
                    {genre}
                    {detail && <span className='font-normal'>, {detail}</span>}
                </span>
            </dd>
            {matches !== undefined && (
                <dd className='type-label col-start-2 flex items-center gap-1.5 font-normal sm:col-start-1'>
                    {matches ? <Check /> : <Cross />}
                    {matches ? MATCHES : DIFFERS}
                </dd>
            )}
            {note && <dd className='type-label col-start-2 font-normal text-ink-2 sm:col-start-1'>{note}</dd>}
        </div>
    );
}

/* ------------------------------------------------------------------ marks */

function Chip({ genre }: { genre: string }) {
    return (
        <span
            aria-hidden
            className='size-3 shrink-0 rounded-full ring-[1.5px] ring-ink'
            style={{ background: genreColor(genre) }}
        />
    );
}

function Check() {
    return (
        <svg aria-hidden viewBox='0 0 16 16' className='size-4 shrink-0' fill='none' stroke='currentColor' strokeWidth='2.25' strokeLinecap='round' strokeLinejoin='round'>
            <path d='M3 8.5 6.5 12 13 4.5' />
        </svg>
    );
}

function Cross() {
    return (
        <svg aria-hidden viewBox='0 0 16 16' className='size-4 shrink-0' fill='none' stroke='currentColor' strokeWidth='2.25' strokeLinecap='round'>
            <path d='M4 4l8 8M12 4l-8 8' />
        </svg>
    );
}

function Arrow({ className }: { className: string }) {
    return (
        <svg aria-hidden viewBox='0 0 20 20' className={className} fill='none' stroke='currentColor' strokeWidth='2.25' strokeLinecap='round' strokeLinejoin='round'>
            <path d='M3.5 10h12.5M11 4.5 16.5 10 11 15.5' />
        </svg>
    );
}

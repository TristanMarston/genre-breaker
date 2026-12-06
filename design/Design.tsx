'use client';

import { useState, useSyncExternalStore, type CSSProperties } from 'react';

/*
 * The /design showcase. Every colour and font here comes from the theme in app/globals.css;
 * this file declares none of its own. Values shown in the tables are read back from the
 * live CSS variables, so the page always reports what the theme actually ships.
 */

type Sample = { id: string; label: number; probs: number[]; flipDb: number; flipTo: string };
type Props = { genres: string[]; sample: Sample };

const genreVar = (g: string) => `--color-genre-${g}`;
const genreColor = (g: string) => `var(${genreVar(g)})`;

/* ------------------------------------------------------------------ theme readback */

type Rgba = [number, number, number, number];

let canvasCtx: CanvasRenderingContext2D | null = null;

// Normalise any CSS colour the build emits to '#rrggbb' or 'rgba(r, g, b, a)'.
function normalise(value: string) {
    if (!value) return '';
    canvasCtx ??= document.createElement('canvas').getContext('2d');
    if (!canvasCtx) return value;
    canvasCtx.fillStyle = '#000';
    canvasCtx.fillStyle = value;
    return String(canvasCtx.fillStyle);
}

function parse(c: string): Rgba {
    if (c.startsWith('#')) return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)).concat(1) as Rgba;
    const [r, g, b, a = 1] = (c.match(/[\d.]+/g) ?? []).map(Number);
    return [r, g, b, a];
}

// A translucent foreground composited over an opaque background.
function over(fg: Rgba, bg: Rgba): Rgba {
    const a = fg[3];
    return [0, 1, 2].map((i) => fg[i] * a + bg[i] * (1 - a)).concat(1) as Rgba;
}

function luminance([r, g, b]: Rgba) {
    const [lr, lg, lb] = [r, g, b].map((v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

function contrast(fg: string, bg: string) {
    if (!fg || !bg) return '';
    const b = parse(bg);
    const [x, y] = [luminance(over(parse(fg), b)), luminance(b)];
    return `${((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)).toFixed(1)}:1`;
}

// '#111111' stays as is; 'rgba(17, 17, 17, 0.8)' reads as '#111111 at 80%'.
function display(c: string) {
    if (!c || c.startsWith('#')) return c;
    const [r, g, b, a] = parse(c);
    const hex = `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
    return a < 1 ? `${hex} at ${Math.round(a * 100)}%` : hex;
}

const subscribe = () => () => {};

function useThemeColors(names: string[]) {
    const snapshot = useSyncExternalStore(
        subscribe,
        () => {
            const cs = getComputedStyle(document.documentElement);
            return names.map((n) => normalise(cs.getPropertyValue(n).trim())).join('|');
        },
        () => '',
    );
    const values = snapshot ? snapshot.split('|') : [];
    const colors: Record<string, string> = Object.fromEntries(names.map((n, i) => [n, values[i] ?? '']));
    return { colors, ready: snapshot !== '' };
}

/* ------------------------------------------------------------------ formatting */

const pct = (p: number) => (p < 0.005 ? '<1%' : `${Math.round(p * 100)}%`);
const db = (g: number) => `${g > 0 ? '+' : g < 0 ? '−' : ''}${Math.abs(g).toFixed(1)} dB`;

/* ------------------------------------------------------------------ content */

const TOKENS = [
    { name: 'ink', cssVar: '--color-ink', utility: 'text-ink', job: 'All text, every rule and every data mark.', on: 'ground' },
    { name: 'ink-2', cssVar: '--color-ink-2', utility: 'text-ink-2', job: 'Secondary text: ink at 80%, never grey.', on: 'ground' },
    { name: 'rule', cssVar: '--color-rule', utility: 'border-rule', job: 'Hairlines between rows.' },
    { name: 'unlit', cssVar: '--color-unlit', utility: 'bg-unlit', job: 'Ground before the reveal: home and quiz.', on: 'unlit' },
] as const;

const TYPE_ROLES = [
    { utility: 'type-display', spec: 'Anybody 800, width 150 (50–150 live), 3–6rem', sample: 'jazz' },
    { utility: 'type-heading', spec: 'Anybody 700, width 110, 1.5rem', sample: 'What genre is this?' },
    {
        utility: 'type-body',
        spec: 'Atkinson Hyperlegible Next 400, 1.0625rem / 1.55',
        sample: 'Turn the volume up or down until the machine changes its mind. The music, and so the genre, stays the same.',
    },
    { utility: 'type-label', spec: 'Atkinson Hyperlegible Next 700, 0.8125rem', sample: 'You · Label · Machine' },
    { utility: 'type-readout', spec: 'Martian Mono 500, width 87.5, tabular, 1.125rem', sample: '−20.0  −6.0  0.0  +4.5 dB   97%' },
    { utility: 'type-mono', spec: 'Martian Mono 500, width 87.5, tabular, 0.8125rem', sample: 'hiphop.00062_b' },
] as const;

const WIDTHS = [0.2, 0.4, 0.6, 0.8, 1];

const h2 = 'type-heading mt-18 mb-5 text-balance';

/* ------------------------------------------------------------------ page */

export default function Design({ genres, sample }: Props) {
    const topIndex = sample.probs.indexOf(Math.max(...sample.probs));
    const top = genres[topIndex];
    const conf = sample.probs[topIndex];
    const label = genres[sample.label];
    const rows = genres.map((g, i) => ({ genre: g, p: sample.probs[i] })).sort((a, b) => b.p - a.p);

    const [lit, setLit] = useState(top);
    const flipped = lit !== top;

    const { colors, ready } = useThemeColors([...TOKENS.map((t) => t.cssVar), ...genres.map(genreVar)]);
    const ground = colors[genreVar(lit)];
    const missing = ready ? genres.filter((g) => !colors[genreVar(g)]) : [];

    return (
        <main
            style={{ '--ground': genreColor(lit) } as CSSProperties}
            className='flex-1 bg-(--ground) py-24 pb-28 transition-colors duration-700 ease-out-expo selection:bg-ink selection:text-(color:--ground) motion-reduce:transition-none'
        >
            <div className='mx-auto max-w-280 px-4 md:px-10'>
                <header className='grid gap-5'>
                    <h1 className='type-display'>Design system</h1>
                    <p className='type-body max-w-[62ch] text-ink-2'>
                        Genre Breaker&apos;s colours and type. The whole page takes the colour of the machine&apos;s
                        top genre, so the room changes colour when the machine changes its mind. Everything else is
                        black ink: the genre is set huge, its width follows the machine&apos;s confidence, and
                        readouts are set in mono. Every value below is read from <code className='type-mono'>app/globals.css</code>.
                    </p>
                    {missing.length > 0 && (
                        <p role='alert' className='type-body max-w-[62ch] border-2 border-ink px-4 py-3'>
                            No colour defined for: {missing.join(', ')}. model.json and globals.css disagree.
                        </p>
                    )}
                </header>

                <div className='mt-10 flex flex-wrap gap-2' role='group' aria-label='Preview a top genre'>
                    {genres.map((g) => (
                        <button
                            key={g}
                            type='button'
                            aria-pressed={lit === g}
                            onClick={() => setLit(g)}
                            className='group inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-ink px-3.5 text-[0.9375rem] font-bold transition-colors duration-150 ease-out-expo hover:bg-ink/8 aria-pressed:bg-ink aria-pressed:text-(color:--ground) motion-reduce:transition-none'
                        >
                            <span
                                aria-hidden
                                className='size-3 shrink-0 rounded-full ring-[1.5px] ring-ink group-aria-pressed:ring-(color:--ground)'
                                style={{ background: genreColor(g) }}
                            />
                            {g}
                        </button>
                    ))}
                </div>

                {/* The moment: one real Break it clip, before and after the volume change. */}
                <div className='mt-12 grid gap-6 border-t-2 border-ink pt-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end lg:gap-12'>
                    <p
                        className='type-display wrap-anywhere transition-[font-stretch] duration-700 ease-out-expo motion-reduce:transition-none'
                        style={{ fontStretch: `${flipped ? 92 : 50 + conf * 100}%` }}
                    >
                        {lit}
                    </p>
                    <div className='grid gap-3 text-lg leading-snug'>
                        <p className='type-mono text-ink-2'>{sample.id}</p>
                        <p>
                            {flipped ? (
                                <>The machine now says {lit}. Does it sound like {lit} to you?</>
                            ) : (
                                <>Labeled {label}, and the machine agrees.</>
                            )}
                        </p>
                        <p className='type-readout mt-2 flex flex-wrap gap-x-4 gap-y-1'>
                            <span>{flipped ? db(sample.flipDb) : db(0)}</span>
                            <span>{flipped ? 'new answer' : `${pct(conf)} sure`}</span>
                        </p>
                    </div>
                </div>

                <h2 className={h2}>Width follows confidence</h2>
                <ol className='grid gap-1'>
                    {WIDTHS.map((w) => (
                        <li
                            key={w}
                            className='grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 border-b border-rule pb-1'
                        >
                            <span
                                className='font-display text-[clamp(1.75rem,6vw,3rem)] leading-none font-extrabold'
                                style={{ fontStretch: `${50 + w * 100}%` }}
                            >
                                {top}
                            </span>
                            <span className='type-mono'>{Math.round(w * 100)}% sure</span>
                        </li>
                    ))}
                </ol>

                <h2 className={h2}>Genre grounds</h2>
                <ol className='grid grid-cols-2 gap-2 sm:grid-cols-5'>
                    {genres.map((g) => (
                        <li
                            key={g}
                            className='grid min-h-32 content-between gap-6 rounded-xl border-[1.5px] border-ink p-3'
                            style={{ background: genreColor(g) }}
                        >
                            <span className='font-display text-lg font-bold [font-stretch:110%]'>{g}</span>
                            <span className='type-mono grid text-[0.6875rem]'>
                                <span>bg-genre-{g}</span>
                                <span>
                                    {colors[genreVar(g)] || '…'} · {contrast(colors['--color-ink'], colors[genreVar(g)])}
                                </span>
                            </span>
                        </li>
                    ))}
                </ol>

                <h2 className={h2}>Probabilities in ink</h2>
                <ul className='border-t-2 border-ink' aria-label={`Sample probabilities for ${sample.id} at 0 dB`}>
                    {rows.map((r) => (
                        <li
                            key={r.genre}
                            className='grid grid-cols-[7rem_minmax(0,1fr)_3.25rem] items-center gap-4 border-b border-rule py-2 text-[0.9375rem] font-bold'
                        >
                            <span className='flex items-center gap-2'>
                                <span
                                    aria-hidden
                                    className='size-3 shrink-0 rounded-full ring-[1.5px] ring-ink'
                                    style={{ background: genreColor(r.genre) }}
                                />
                                {r.genre}
                            </span>
                            <span aria-hidden className='h-3.5'>
                                <span
                                    className='block h-full rounded-r-[7px] bg-ink'
                                    style={{ width: `${Math.max(r.p, 0.004) * 100}%` }}
                                />
                            </span>
                            <span className='type-mono text-right'>{pct(r.p)}</span>
                        </li>
                    ))}
                </ul>

                <div className='mt-18 grid gap-12 lg:grid-cols-2 lg:gap-16'>
                    <section aria-labelledby='type-title'>
                        <h2 id='type-title' className='type-heading mb-5'>
                            Type
                        </h2>
                        <dl>
                            {TYPE_ROLES.map((r) => (
                                <div key={r.utility} className='grid gap-1.5 border-t border-rule py-4'>
                                    <dt className='type-label flex flex-wrap gap-x-3 gap-y-1'>
                                        <code className='type-mono'>{r.utility}</code>
                                        <span className='font-normal text-ink-2'>{r.spec}</span>
                                    </dt>
                                    <dd className={`${r.utility} wrap-anywhere whitespace-pre-wrap`}>{r.sample}</dd>
                                </div>
                            ))}
                        </dl>
                    </section>

                    <section aria-labelledby='tokens-title'>
                        <h2 id='tokens-title' className='type-heading mb-5'>
                            Colour tokens
                        </h2>
                        <table className='w-full border-collapse text-sm'>
                            <caption className='sr-only'>
                                Text and surface tokens, with contrast against the current ground
                            </caption>
                            <thead>
                                <tr className='type-label text-left'>
                                    <th scope='col' className='pr-2 pb-2'>Token</th>
                                    <th scope='col' className='pr-2 pb-2'>Value</th>
                                    <th scope='col' className='pr-2 pb-2 max-sm:hidden'>Job</th>
                                    <th scope='col' className='pb-2 text-right'>Contrast</th>
                                </tr>
                            </thead>
                            <tbody>
                                {TOKENS.map((t) => {
                                    const value = colors[t.cssVar];
                                    const bg = 'on' in t ? (t.on === 'ground' ? ground : value) : '';
                                    const fg = 'on' in t && t.on === 'unlit' ? colors['--color-ink'] : value;
                                    return (
                                        <tr key={t.name} className='border-t border-rule align-top'>
                                            <th scope='row' className='py-2 pr-2 text-left font-bold whitespace-nowrap'>
                                                <span
                                                    aria-hidden
                                                    className='mr-2 inline-block size-[0.9em] align-[-0.1em] ring-1 ring-rule'
                                                    style={{ background: `var(${t.cssVar})` }}
                                                />
                                                {t.name}
                                                <code className='type-mono block font-normal text-ink-2'>{t.utility}</code>
                                            </th>
                                            <td className='type-mono py-2 pr-2'>{display(value) || '…'}</td>
                                            <td className='py-2 pr-2 max-sm:hidden'>{t.job}</td>
                                            <td className='type-mono py-2 text-right'>{bg ? contrast(fg, bg) : ''}</td>
                                        </tr>
                                    );
                                })}
                                <tr className='border-t border-rule align-top'>
                                    <th scope='row' className='py-2 pr-2 text-left font-bold whitespace-nowrap'>
                                        genre ground
                                        <code className='type-mono block font-normal text-ink-2'>bg-genre-{lit}</code>
                                    </th>
                                    <td className='type-mono py-2 pr-2'>{ground || '…'}</td>
                                    <td className='py-2 pr-2 max-sm:hidden'>
                                        The machine&apos;s top genre, full bleed. Contrast column is measured against it.
                                    </td>
                                    <td />
                                </tr>
                            </tbody>
                        </table>
                        <ul className='mt-8 grid max-w-[62ch] list-disc gap-2.5 pl-[1.1em] text-[0.9375rem] text-ink-2'>
                            <li>
                                Colour is the room, not the marks. Bars, rules and text are ink, so every ground works
                                with every chart.
                            </li>
                            <li>Every genre ground passes 7:1 under ink; secondary text is ink at 80%, never grey.</li>
                            <li>Before the reveal the room is unlit, so the quiz shows no machine colour.</li>
                            <li>
                                The ground fades over 0.7 s with an exponential ease-out; with reduced motion it
                                switches instantly.
                            </li>
                        </ul>
                    </section>
                </div>
            </div>
        </main>
    );
}

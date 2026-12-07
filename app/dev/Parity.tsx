'use client';

import { useMemo, type ReactNode } from 'react';
import { clips, getClip, model, type TestSet } from '@/lib/data';
import {
    applyGain,
    argmax,
    findFlip,
    formatDb,
    predict,
    prepareSweep,
    safeRange,
    scores,
    sweepAt,
    type Sweep,
} from '@/lib/model';
import { useTestSet } from '@/lib/useTestSet';
import { accuracyReference, clipReference, sweepReference } from './reference';

const genre = (i: number | undefined) => (i === undefined ? '—' : (model.genres[i] ?? `#${i}`));
const pct1 = (p: number) => Math.round(p * 1000) / 10;

/* ------------------------------------------------------------------ pieces */

function Verdict({ pass }: { pass: boolean }) {
    return (
        <span className={`type-mono font-bold ${pass ? '' : 'underline decoration-2'}`}>{pass ? '✓ PASS' : '✗ FAIL'}</span>
    );
}

function Check({ title, pass, children }: { title: string; pass: boolean | null; children: ReactNode }) {
    return (
        <li className='grid gap-1 border-t border-rule py-3 sm:grid-cols-[minmax(0,1fr)_7rem] sm:gap-4'>
            <div className='grid gap-1'>
                <p className='font-bold'>{title}</p>
                <div className='type-mono text-ink-2'>{children}</div>
            </div>
            <div className='sm:text-right'>{pass === null ? <span className='type-mono'>loading…</span> : <Verdict pass={pass} />}</div>
        </li>
    );
}

const th = 'type-label py-2 pr-3 text-left align-bottom';
const td = 'type-mono py-1.5 pr-3 align-top whitespace-nowrap';

/* ------------------------------------------------------------------ checks */

function useClipChecks() {
    return useMemo(() => {
        let maxDiff = 0;
        let gainZeroOk = true;
        for (const c of clips) {
            const p = predict(model, c.features);
            p.probs.forEach((v, i) => (maxDiff = Math.max(maxDiff, Math.abs(v - c.pythonProbs[i]))));
            const same = applyGain(model, c.features, 0);
            if (same === c.features || same.some((v, i) => v !== c.features[i])) gainZeroOk = false;
        }
        const rows = clipReference.map((ref) => {
            const clip = getClip(ref.id);
            if (!clip) return { ref, found: false as const, pass: false };
            const p = predict(model, clip.features);
            const range = safeRange(model, clip.peakDb);
            const flip = findFlip(model, clip.features, range);
            const g = (name: string) => model.genres.indexOf(name);
            const pass =
                clip.label === g(ref.label) &&
                p.answer === g(ref.answer) &&
                pct1(p.confidence) === ref.confidencePct &&
                range.min === ref.sliderMin &&
                range.max === ref.sliderMax &&
                flip?.gainDb === ref.flipDb &&
                flip?.answer === g(ref.flipTo);
            return { ref, found: true as const, clip, p, range, flip, pass };
        });
        const unlisted = clips.filter((c) => !clipReference.some((r) => r.id === c.id)).map((c) => c.id);
        return { maxDiff, gainZeroOk, rows, unlisted };
    }, []);
}

function useTestSetChecks(testSet: TestSet | null) {
    return useMemo(() => {
        if (!testSet) return null;
        const sweep: Sweep = prepareSweep(model, testSet);
        const correct = Math.round(sweep.accuracy0 * sweep.n);
        const gainZeroOk = testSet.features.every((x) => {
            const y = applyGain(model, x, 0);
            return y !== x && y.every((v, i) => v === x[i]);
        });
        const sweepRows = sweepReference.map((ref) => {
            const s = sweepAt(model, sweep, ref.gainDb);
            const top = s.topDestination ? model.genres[s.topDestination.genre] : null;
            const topPct = s.topDestination ? Math.round(s.topDestination.shareOfChanges * 100) : null;
            const pass =
                s.included === ref.included &&
                s.changed === ref.changed &&
                s.excluded === ref.excluded &&
                top === ref.topDestination &&
                topPct === ref.topSharePct;
            return { ref, s, top, topPct, pass };
        });
        // The chart's fast path against a full rescore of applyGain's output, at every slider step.
        const mismatches: number[] = [];
        const { minDb, maxBoostDb, headroomMarginDb } = model.gain;
        for (let h = minDb * 2; h <= maxBoostDb * 2; h++) {
            const g = h / 2;
            const fast = sweepAt(model, sweep, g);
            let changed = 0;
            let included = 0;
            for (let i = 0; i < sweep.n; i++) {
                if (g > 0 && g > -testSet.peakDb[i] - headroomMarginDb) continue;
                included++;
                if (argmax(scores(model, applyGain(model, testSet.features[i], g))) !== sweep.pred0[i]) changed++;
            }
            if (fast.changed !== changed || fast.included !== included) mismatches.push(g);
        }
        return { sweep, correct, gainZeroOk, sweepRows, mismatches };
    }, [testSet]);
}

/* ------------------------------------------------------------------ page */

export default function Parity() {
    const testSetState = useTestSet();
    const testSet = testSetState.status === 'ready' ? testSetState.testSet : null;
    const clipChecks = useClipChecks();
    const tsChecks = useTestSetChecks(testSet);

    const flipsPass = clipChecks.rows.every((r) => r.pass) && clipChecks.unlisted.length === 0;
    const verdicts = [
        clipChecks.maxDiff < 1e-3,
        clipChecks.gainZeroOk && (tsChecks?.gainZeroOk ?? true),
        flipsPass,
        ...(tsChecks
            ? [
                  Math.abs(tsChecks.sweep.accuracy0 - model.eval.testAccuracy) < 1e-3 &&
                      tsChecks.correct === accuracyReference.correct &&
                      tsChecks.sweep.n === accuracyReference.total,
                  tsChecks.sweepRows.every((r) => r.pass),
                  tsChecks.mismatches.length === 0,
              ]
            : []),
    ];
    const passed = verdicts.filter(Boolean).length;
    const total = tsChecks ? 6 : verdicts.length;

    return (
        <section aria-labelledby='parity-title' className='grid gap-10'>
            <div className='grid gap-2'>
                <h2 id='parity-title' className='type-heading'>
                    Parity
                </h2>
                <p className='type-readout' role='status'>
                    {passed} of {total} checks pass{tsChecks ? '' : ' (test set still loading)'}
                    {passed === total && tsChecks ? ' ✓' : ''}
                </p>
                {testSetState.status === 'error' && (
                    <p role='alert' className='border-2 border-ink px-4 py-3'>
                        {testSetState.error.message}{' '}
                        <button type='button' className='underline' onClick={testSetState.retry}>
                            Try again
                        </button>
                    </p>
                )}
            </div>

            <ul className='border-b border-rule'>
                <Check title='Probabilities match pythonProbs within 1e-3 (36 clips)' pass={clipChecks.maxDiff < 1e-3}>
                    largest difference {clipChecks.maxDiff.toExponential(2)}
                </Check>
                <Check
                    title='applyGain(x, 0) returns a new array equal to x'
                    pass={tsChecks ? clipChecks.gainZeroOk && tsChecks.gainZeroOk : null}
                >
                    36 app clips and {tsChecks?.sweep.n ?? '…'} test excerpts
                </Check>
                <Check
                    title='Accuracy at 0 dB equals model.eval.testAccuracy within 1e-3'
                    pass={
                        tsChecks
                            ? Math.abs(tsChecks.sweep.accuracy0 - model.eval.testAccuracy) < 1e-3 &&
                              tsChecks.correct === accuracyReference.correct
                            : null
                    }
                >
                    {tsChecks
                        ? `${tsChecks.correct} / ${tsChecks.sweep.n} = ${tsChecks.sweep.accuracy0.toFixed(6)}; model.json says ${model.eval.testAccuracy}`
                        : '…'}
                </Check>
                <Check title='Answer, confidence, slider range and flip point match section 15 (36 clips)' pass={flipsPass}>
                    {clipChecks.rows.filter((r) => r.pass).length} of {clipReference.length} match
                    {clipChecks.unlisted.length > 0 && `; not in the reference table: ${clipChecks.unlisted.join(', ')}`}
                </Check>
                <Check
                    title='All-600 sweep matches section 15 (8 gains)'
                    pass={tsChecks ? tsChecks.sweepRows.every((r) => r.pass) : null}
                >
                    {tsChecks ? `${tsChecks.sweepRows.filter((r) => r.pass).length} of ${sweepReference.length} match` : '…'}
                </Check>
                <Check
                    title='Fast sweep equals full rescoring at every 0.5 dB step'
                    pass={tsChecks ? tsChecks.mismatches.length === 0 : null}
                >
                    {tsChecks
                        ? tsChecks.mismatches.length
                            ? `differs at ${tsChecks.mismatches.map(formatDb).join(', ')}`
                            : `${model.gain.minDb} to +${model.gain.maxBoostDb} dB, every step identical`
                        : '…'}
                </Check>
            </ul>

            <div className='grid gap-3'>
                <h3 className='type-heading'>Clips (section 15)</h3>
                <div className='overflow-x-auto'>
                    <table className='w-full border-collapse'>
                        <thead>
                            <tr className='border-b-2 border-ink'>
                                <th className={th}>Clip</th>
                                <th className={th}>Label</th>
                                <th className={th}>Machine at 0 dB</th>
                                <th className={th}>Range</th>
                                <th className={th}>Flip</th>
                                <th className={th}>Expected</th>
                                <th className={`${th} text-right`}>Result</th>
                            </tr>
                        </thead>
                        <tbody>
                            {clipChecks.rows.map((row) => (
                                <tr key={row.ref.id} className='border-b border-rule'>
                                    <td className={td}>{row.ref.id}</td>
                                    {row.found ? (
                                        <>
                                            <td className={td}>{genre(row.clip.label)}</td>
                                            <td className={td}>
                                                {row.p.answer !== row.clip.label && '✗ '}
                                                {genre(row.p.answer)}, {pct1(row.p.confidence).toFixed(1)}%
                                            </td>
                                            <td className={td}>
                                                {formatDb(row.range.min)} to {formatDb(row.range.max)}
                                            </td>
                                            <td className={td}>
                                                {row.flip ? `${formatDb(row.flip.gainDb)} → ${genre(row.flip.answer)}` : 'none'}
                                            </td>
                                        </>
                                    ) : (
                                        <td className={td} colSpan={4}>
                                            missing from clips.json
                                        </td>
                                    )}
                                    <td className={`${td} text-ink-2`}>
                                        {row.ref.answer} {row.ref.confidencePct.toFixed(1)}% · {formatDb(row.ref.sliderMax)} ·{' '}
                                        {formatDb(row.ref.flipDb)} → {row.ref.flipTo}
                                    </td>
                                    <td className={`${td} text-right`}>
                                        <Verdict pass={row.pass} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className='grid gap-3'>
                <h3 className='type-heading'>All-600 sweep (section 15)</h3>
                {tsChecks ? (
                    <div className='overflow-x-auto'>
                        <table className='w-full border-collapse'>
                            <thead>
                                <tr className='border-b-2 border-ink'>
                                    <th className={th}>Gain</th>
                                    <th className={th}>Included</th>
                                    <th className={th}>Changed</th>
                                    <th className={th}>Most move to</th>
                                    <th className={th}>Left out</th>
                                    <th className={th}>Expected</th>
                                    <th className={`${th} text-right`}>Result</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tsChecks.sweepRows.map(({ ref, s, top, topPct, pass }) => (
                                    <tr key={ref.gainDb} className='border-b border-rule'>
                                        <td className={td}>{formatDb(ref.gainDb)}</td>
                                        <td className={td}>{s.included}</td>
                                        <td className={td}>
                                            {s.changed} ({(s.changedShare * 100).toFixed(1)}%)
                                        </td>
                                        <td className={td}>{top ? `${top} (${topPct}%)` : '–'}</td>
                                        <td className={td}>{s.excluded}</td>
                                        <td className={`${td} text-ink-2`}>
                                            {ref.included} · {ref.changed} · {ref.topDestination ?? '–'}
                                            {ref.topSharePct !== null && ` ${ref.topSharePct}%`} · {ref.excluded}
                                        </td>
                                        <td className={`${td} text-right`}>
                                            <Verdict pass={pass} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className='type-mono'>{testSetState.status === 'error' ? 'Test set failed to load.' : 'Loading test set…'}</p>
                )}
            </div>
        </section>
    );
}

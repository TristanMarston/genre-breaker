/*
 * The classifier's math (SPEC section 6). Plain TypeScript, no libraries, no React.
 *
 * Every function takes the Model as an argument and reads genre order, feature order and the
 * volume-sensitive feature indices from it; nothing here hardcodes an index or a genre.
 * Gains are in dB; 0 dB is the recording as measured.
 */

import type { Model, TestSet } from './data';

/** The slider and the flip search move in 0.5 dB steps. */
export const GAIN_STEP_DB = 0.5;

/* ------------------------------------------------------------------ prediction */

/** z_j = (x_j − mean_j) / scale_j */
export function standardise(model: Model, x: readonly number[]): number[] {
    return x.map((v, j) => (v - model.mean[j]) / model.scale[j]);
}

/** score_g = intercept_g + Σ_j coef[g][j] · z_j */
export function scores(model: Model, x: readonly number[]): number[] {
    const z = standardise(model, x);
    return model.intercept.map((b, g) => {
        const w = model.coef[g];
        let s = b;
        for (let j = 0; j < z.length; j++) s += w[j] * z[j];
        return s;
    });
}

/** Softmax, with max(score) subtracted before exp so it cannot overflow. */
export function softmax(s: readonly number[]): number[] {
    const max = Math.max(...s);
    const e = s.map((v) => Math.exp(v - max));
    const total = e.reduce((a, b) => a + b, 0);
    return e.map((v) => v / total);
}

/** Index of the largest value; the first one wins a tie. */
export function argmax(v: ArrayLike<number>): number {
    let best = 0;
    for (let i = 1; i < v.length; i++) if (v[i] > v[best]) best = i;
    return best;
}

export type Prediction = {
    gainDb: number;
    scores: number[];
    /** One per genre, summing to 1. */
    probs: number[];
    /** Genre index of the top probability. */
    answer: number;
    /** probs[answer]: the machine's confidence. Display as a whole percent. */
    confidence: number;
};

/** The machine's answer for raw features x at a gain (default 0 dB). */
export function predict(model: Model, x: readonly number[], gainDb = 0): Prediction {
    const s = scores(model, gainDb === 0 ? x : applyGain(model, x, gainDb));
    const probs = softmax(s);
    const answer = argmax(probs);
    return { gainDb, scores: s, probs, answer, confidence: probs[answer] };
}

/* ------------------------------------------------------------------ volume */

/**
 * Raw features after a volume change of gainDb. Only three move:
 * mfcc_0_mean + mfcc0PerDb·G, and rms_mean and rms_std times k = 10^(G/20).
 * Returns a new array; never mutates x.
 */
export function applyGain(model: Model, x: readonly number[], gainDb: number): number[] {
    const out = x.slice();
    if (gainDb === 0) return out;
    const { mfcc0MeanIndex, rmsMeanIndex, rmsStdIndex, mfcc0PerDb } = model.gain;
    const k = 10 ** (gainDb / 20);
    out[mfcc0MeanIndex] = x[mfcc0MeanIndex] + mfcc0PerDb * gainDb;
    out[rmsMeanIndex] = x[rmsMeanIndex] * k;
    out[rmsStdIndex] = x[rmsStdIndex] * k;
    return out;
}

/** Linear amplitude factor for a gain in dB, for the audio GainNode. */
export function dbToGain(gainDb: number): number {
    return 10 ** (gainDb / 20);
}

export type VolumeFeature = {
    index: number;
    /** Name in model.features, e.g. "mfcc_0_mean". */
    name: string;
    /** Plain-English name for the "What changed" panel. */
    plainName: string;
};

/** The three features a volume change moves, in panel order. */
export function volumeFeatures(model: Model): VolumeFeature[] {
    const { mfcc0MeanIndex, rmsMeanIndex, rmsStdIndex } = model.gain;
    return [
        { index: mfcc0MeanIndex, plainName: 'overall level' },
        { index: rmsMeanIndex, plainName: 'average loudness' },
        { index: rmsStdIndex, plainName: 'loudness variation' },
    ].map((f) => ({ ...f, name: model.features[f.index] }));
}

/* ------------------------------------------------------------------ safe range */

export type SafeRange = {
    /** Lowest slider value (model.gain.minDb, −20). */
    min: number;
    /** Highest slider value, snapped down to 0.5 dB; 0 when there is no headroom. */
    max: number;
    step: number;
};

/**
 * The slider range that can never distort playback:
 * maxGain = min(maxBoostDb, −peakDb − headroomMarginDb), max = max(0, floor(maxGain·2)/2).
 * Pass the clips.json peakDb for anything that plays audio.
 */
export function safeRange(model: Model, peakDb: number): SafeRange {
    const { maxBoostDb, minDb, headroomMarginDb } = model.gain;
    const maxGain = Math.min(maxBoostDb, -peakDb - headroomMarginDb);
    return { min: minDb, max: Math.max(0, Math.floor(maxGain * 2) / 2), step: GAIN_STEP_DB };
}

/** Clamps a gain into the range and snaps it to the nearest step (for keyboard and drag input). */
export function clampGain(range: SafeRange, gainDb: number): number {
    const snapped = Math.round(gainDb / range.step) * range.step;
    const clamped = Math.min(range.max, Math.max(range.min, snapped));
    return clamped === 0 ? 0 : clamped; // never −0
}

/* ------------------------------------------------------------------ flip point */

export type Flip = {
    /** The smallest gain change that flips the answer. */
    gainDb: number;
    /** The new top genre at that gain. */
    answer: number;
};

/**
 * The flip point: the first gain in the range, searching outward from 0 dB in 0.5 dB steps
 * with ties going to turning down, whose answer differs from the 0 dB answer.
 * Null if nothing in the range flips (never the case for the 36 app clips).
 */
export function findFlip(model: Model, x: readonly number[], range: SafeRange): Flip | null {
    const base = argmax(scores(model, x));
    // Work in whole steps so 0.5 dB values never accumulate float error.
    const downSteps = Math.round(-range.min / range.step);
    const upSteps = Math.round(range.max / range.step);
    for (let n = 1; n <= Math.max(downSteps, upSteps); n++) {
        for (const sign of [-1, 1]) {
            if ((sign < 0 ? downSteps : upSteps) < n) continue;
            const gainDb = sign * n * range.step;
            const answer = argmax(scores(model, applyGain(model, x, gainDb)));
            if (answer !== base) return { gainDb, answer };
        }
    }
    return null;
}

/* ------------------------------------------------------------------ "What changed" panel */

export type FeatureChange = VolumeFeature & {
    before: number;
    after: number;
    /** (after − before) / scale: the move in training standard deviations. */
    dz: number;
};

export type WhatChanged = {
    gainDb: number;
    features: FeatureChange[];
    /** Per genre: how much the volume change added to that genre's score. */
    dScore: number[];
};

/** How a gain changes the three volume-sensitive features and each genre's score, versus 0 dB. */
export function whatChanged(model: Model, x: readonly number[], gainDb: number): WhatChanged {
    const after = applyGain(model, x, gainDb);
    const features = volumeFeatures(model).map((f) => ({
        ...f,
        before: x[f.index],
        after: after[f.index],
        dz: (after[f.index] - x[f.index]) / model.scale[f.index],
    }));
    const dScore = model.coef.map((w) => features.reduce((s, f) => s + w[f.index] * f.dz, 0));
    return { gainDb, features, dScore };
}

/* ------------------------------------------------------------------ all-600 sweep */

/**
 * The test set prepared for fast sweeps. Built once per page with `prepareSweep`.
 *
 * At gain G only three features move, so each score is its 0 dB score plus a small correction:
 *   score_g(G) = score_g(0) + coef[g][m0]·perDb·G/scale_m0 + (k − 1)·(a_g·rmsMean_i + b_g·rmsStd_i)
 * where a_g = coef[g][rm]/scale_rm and b_g = coef[g][rs]/scale_rs. This is the same arithmetic as
 * rescoring applyGain's output (SPEC section 6), about 16 times cheaper.
 */
export type Sweep = {
    n: number;
    labels: number[];
    peakDb: number[];
    /** n × genres, row-major: each excerpt's scores at 0 dB. */
    baseScores: Float64Array;
    /** Each excerpt's answer at 0 dB. */
    pred0: Int32Array;
    /** Share of all excerpts answered as each genre at 0 dB (the chart's faint markers). */
    shares0: number[];
    /** pred0 == label over all excerpts. Equals model.eval.testAccuracy. */
    accuracy0: number;
    rmsMean: Float64Array;
    rmsStd: Float64Array;
};

export function prepareSweep(model: Model, testSet: TestSet): Sweep {
    const n = testSet.ids.length;
    const g = model.genres.length;
    const { rmsMeanIndex, rmsStdIndex } = model.gain;
    const baseScores = new Float64Array(n * g);
    const pred0 = new Int32Array(n);
    const rmsMean = new Float64Array(n);
    const rmsStd = new Float64Array(n);
    const counts0 = new Array<number>(g).fill(0);
    let correct = 0;
    for (let i = 0; i < n; i++) {
        const x = testSet.features[i];
        const s = scores(model, x);
        baseScores.set(s, i * g);
        pred0[i] = argmax(s);
        counts0[pred0[i]]++;
        if (pred0[i] === testSet.labels[i]) correct++;
        rmsMean[i] = x[rmsMeanIndex];
        rmsStd[i] = x[rmsStdIndex];
    }
    return {
        n,
        labels: testSet.labels,
        peakDb: testSet.peakDb,
        baseScores,
        pred0,
        shares0: counts0.map((c) => c / n),
        accuracy0: correct / n,
        rmsMean,
        rmsStd,
    };
}

export type SweepResult = {
    gainDb: number;
    /** Excerpts that can take this gain without distorting (all of them at or below 0 dB). */
    included: number;
    /** Left out because they would distort at this gain. */
    excluded: number;
    /** Included excerpts whose answer differs from their 0 dB answer. */
    changed: number;
    /** changed / included (0 when nothing is included). */
    changedShare: number;
    /** Per genre: share of included excerpts answered as that genre at this gain. */
    shares: number[];
    /** Per genre: how many of the changed excerpts moved to it. */
    movedTo: number[];
    /** Where most changed excerpts went, with its share of the changes; null when none changed. */
    topDestination: { genre: number; shareOfChanges: number } | null;
    /** Included excerpts answered correctly at this gain, over included. */
    accuracy: number;
};

/** What a gain does to the whole test set. About 600 × 10 × 2 multiply-adds. */
export function sweepAt(model: Model, sweep: Sweep, gainDb: number): SweepResult {
    const g = model.genres.length;
    const { mfcc0MeanIndex, rmsMeanIndex, rmsStdIndex, mfcc0PerDb, headroomMarginDb } = model.gain;
    const km1 = dbToGain(gainDb) - 1;
    const d0 = (mfcc0PerDb * gainDb) / model.scale[mfcc0MeanIndex];
    const c0 = model.coef.map((w) => w[mfcc0MeanIndex] * d0);
    const a = model.coef.map((w) => w[rmsMeanIndex] / model.scale[rmsMeanIndex]);
    const b = model.coef.map((w) => w[rmsStdIndex] / model.scale[rmsStdIndex]);

    const counts = new Array<number>(g).fill(0);
    const movedTo = new Array<number>(g).fill(0);
    let included = 0;
    let changed = 0;
    let correct = 0;
    for (let i = 0; i < sweep.n; i++) {
        if (gainDb > 0 && gainDb > -sweep.peakDb[i] - headroomMarginDb) continue;
        included++;
        let pred = 0;
        let best = -Infinity;
        for (let k = 0; k < g; k++) {
            const s = sweep.baseScores[i * g + k] + c0[k] + km1 * (a[k] * sweep.rmsMean[i] + b[k] * sweep.rmsStd[i]);
            if (s > best) {
                best = s;
                pred = k;
            }
        }
        counts[pred]++;
        if (pred === sweep.labels[i]) correct++;
        if (pred !== sweep.pred0[i]) {
            changed++;
            movedTo[pred]++;
        }
    }
    const top = argmax(movedTo);
    return {
        gainDb,
        included,
        excluded: sweep.n - included,
        changed,
        changedShare: included ? changed / included : 0,
        shares: counts.map((c) => (included ? c / included : 0)),
        movedTo,
        topDestination: changed ? { genre: top, shareOfChanges: movedTo[top] / changed } : null,
        accuracy: included ? correct / included : 0,
    };
}

/* ------------------------------------------------------------------ formatting */

const MINUS = '−';

/** "+4.5 dB", "−6.0 dB", "0.0 dB". */
export function formatDb(gainDb: number): string {
    const sign = gainDb > 0 ? '+' : gainDb < 0 ? MINUS : '';
    return `${sign}${Math.abs(gainDb).toFixed(1)} dB`;
}

/** Whole percent: "97%". A probability above 0 but under 0.5% reads "<1%". */
export function formatPercent(p: number): string {
    if (p > 0 && p < 0.005) return '<1%';
    return `${Math.round(p * 100)}%`;
}

/** Signed score change: "+2.31", "−0.84". */
export function formatDelta(d: number): string {
    const sign = d > 0 ? '+' : d < 0 ? MINUS : '';
    return `${sign}${Math.abs(d).toFixed(2)}`;
}

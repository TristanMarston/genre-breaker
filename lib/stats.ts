/*
 * Documented statistics for on-screen copy. Every figure here comes from model.json (or is derived
 * exactly from it) or from lib/findings.ts, so copy never hardcodes a number (SPEC section 2).
 * Figures that need the test set (accuracy or answers at a volume) are computed live instead;
 * see components/about/Live.tsx.
 */

import { model } from './data';
import { findings } from './findings';
import { volumeFeatures } from './model';

const features = model.features;

/** Index range (1-based, as shown to readers) and count of the features whose names match. */
function group(test: (name: string) => boolean) {
    const indices = features.flatMap((name, i) => (test(name) ? [i + 1] : []));
    return { first: indices[0], last: indices[indices.length - 1], count: indices.length };
}

/** 3: the test set's excerpts per clip (600 excerpts from 200 clips). */
const excerptsPerClip = model.eval.testCount / model.meta.testClips;

export const stats = {
    dataset: model.meta.dataset,
    genreCount: model.genres.length,
    featureCount: features.length,
    volumeFeatureCount: volumeFeatures(model).length,

    excerptSeconds: model.meta.excerptSeconds,
    excerptsPerClip,
    clipSeconds: excerptsPerClip * model.meta.excerptSeconds,
    trainClips: model.meta.trainClips,
    testClips: model.meta.testClips,
    trainExcerpts: model.meta.trainClips * excerptsPerClip,
    testExcerpts: model.eval.testCount,

    testAccuracy: model.eval.testAccuracy,
    trainAccuracy: model.eval.trainAccuracy,
    minGainDb: model.gain.minDb,

    /** 20: distinct MFCC coefficients (each measured as a mean and a spread). */
    mfccCount: new Set(features.filter((f) => f.startsWith('mfcc_')).map((f) => f.split('_')[1])).size,
    featureGroups: {
        timbre: group((f) => f.startsWith('mfcc_')),
        brightness: group((f) => f.startsWith('centroid_') || f.startsWith('rolloff_')),
        noisiness: group((f) => f.startsWith('zcr_')),
        loudness: group((f) => f.startsWith('rms_')),
    },

    mp3: findings.mp3,
    volumeFree: findings.volumeFreeModel,
    tzanetakisCookAccuracy: findings.tzanetakisCookAccuracy,
} as const;

/* ------------------------------------------------------------------ formatting for prose */

/** One decimal for accuracies: 0.686667 → "68.7%". */
export const pct1 = (p: number) => `${(p * 100).toFixed(1)}%`;

/** Thousands separators: 2397 → "2,397". */
export const count = (n: number) => n.toLocaleString('en-US');

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

/** Small numbers as words in running text (3 → "three"); larger ones as digits. */
export const word = (n: number) => WORDS[n] ?? count(n);

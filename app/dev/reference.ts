/*
 * Expected values from SPEC section 15, used only by /dev to check lib/model.ts.
 * These are test fixtures, not app figures: nothing outside /dev may import this file.
 */

export type ClipReference = {
    id: string;
    label: string;
    /** Machine's answer at 0 dB. */
    answer: string;
    /** Confidence at 0 dB, in percent to one decimal. */
    confidencePct: number;
    sliderMin: number;
    sliderMax: number;
    flipDb: number;
    flipTo: string;
};

export const clipReference: ClipReference[] = [
    // Break it (6)
    { id: 'hiphop.00062_b', label: 'hiphop', answer: 'hiphop', confidencePct: 97.1, sliderMin: -20, sliderMax: 0, flipDb: -6, flipTo: 'reggae' },
    { id: 'pop.00051_b', label: 'pop', answer: 'pop', confidencePct: 95.8, sliderMin: -20, sliderMax: 0, flipDb: -9.5, flipTo: 'reggae' },
    { id: 'blues.00082_a', label: 'blues', answer: 'blues', confidencePct: 94.8, sliderMin: -20, sliderMax: 0, flipDb: -7, flipTo: 'country' },
    { id: 'country.00064_a', label: 'country', answer: 'country', confidencePct: 86.6, sliderMin: -20, sliderMax: 6, flipDb: 6, flipTo: 'blues' },
    { id: 'reggae.00053_c', label: 'reggae', answer: 'reggae', confidencePct: 72.5, sliderMin: -20, sliderMax: 5, flipDb: 4.5, flipTo: 'hiphop' },
    { id: 'disco.00077_b', label: 'disco', answer: 'disco', confidencePct: 69.0, sliderMin: -20, sliderMax: 0, flipDb: -8, flipTo: 'rock' },
    // Quiz (30)
    { id: 'blues.00051_a', label: 'blues', answer: 'metal', confidencePct: 48.2, sliderMin: -20, sliderMax: 0.5, flipDb: -13.5, flipTo: 'country' },
    { id: 'blues.00088_a', label: 'blues', answer: 'blues', confidencePct: 87.6, sliderMin: -20, sliderMax: 0, flipDb: -5, flipTo: 'country' },
    { id: 'blues.00077_a', label: 'blues', answer: 'blues', confidencePct: 61.9, sliderMin: -20, sliderMax: 0, flipDb: -1.5, flipTo: 'rock' },
    { id: 'classical.00093_a', label: 'classical', answer: 'classical', confidencePct: 90.9, sliderMin: -20, sliderMax: 4.5, flipDb: 3.5, flipTo: 'blues' },
    { id: 'classical.00038_c', label: 'classical', answer: 'classical', confidencePct: 68.1, sliderMin: -20, sliderMax: 5.5, flipDb: 4, flipTo: 'jazz' },
    { id: 'classical.00005_c', label: 'classical', answer: 'classical', confidencePct: 72.0, sliderMin: -20, sliderMax: 6, flipDb: 5, flipTo: 'jazz' },
    { id: 'country.00056_b', label: 'country', answer: 'blues', confidencePct: 82.9, sliderMin: -20, sliderMax: 2.5, flipDb: -19.5, flipTo: 'classical' },
    { id: 'country.00067_a', label: 'country', answer: 'country', confidencePct: 46.7, sliderMin: -20, sliderMax: 3.5, flipDb: 1, flipTo: 'blues' },
    { id: 'country.00031_c', label: 'country', answer: 'country', confidencePct: 91.2, sliderMin: -20, sliderMax: 3, flipDb: -10, flipTo: 'classical' },
    { id: 'disco.00062_c', label: 'disco', answer: 'hiphop', confidencePct: 37.9, sliderMin: -20, sliderMax: 0, flipDb: -1.5, flipTo: 'reggae' },
    { id: 'disco.00032_c', label: 'disco', answer: 'disco', confidencePct: 56.3, sliderMin: -20, sliderMax: 0.5, flipDb: -3, flipTo: 'reggae' },
    { id: 'disco.00007_b', label: 'disco', answer: 'disco', confidencePct: 63.3, sliderMin: -20, sliderMax: 0, flipDb: -18, flipTo: 'jazz' },
    { id: 'hiphop.00046_a', label: 'hiphop', answer: 'pop', confidencePct: 46.2, sliderMin: -20, sliderMax: 0, flipDb: -1, flipTo: 'hiphop' },
    { id: 'hiphop.00063_b', label: 'hiphop', answer: 'hiphop', confidencePct: 88.4, sliderMin: -20, sliderMax: 0, flipDb: -3.5, flipTo: 'reggae' },
    { id: 'hiphop.00090_b', label: 'hiphop', answer: 'hiphop', confidencePct: 38.5, sliderMin: -20, sliderMax: 3.5, flipDb: -3.5, flipTo: 'disco' },
    { id: 'jazz.00066_b', label: 'jazz', answer: 'country', confidencePct: 95.6, sliderMin: -20, sliderMax: 2.5, flipDb: -9.5, flipTo: 'classical' },
    { id: 'jazz.00016_c', label: 'jazz', answer: 'jazz', confidencePct: 87.3, sliderMin: -20, sliderMax: 2.5, flipDb: -15.5, flipTo: 'classical' },
    { id: 'jazz.00064_c', label: 'jazz', answer: 'jazz', confidencePct: 77.9, sliderMin: -20, sliderMax: 1.5, flipDb: -17, flipTo: 'classical' },
    { id: 'metal.00022_c', label: 'metal', answer: 'country', confidencePct: 35.4, sliderMin: -20, sliderMax: 0, flipDb: -6.5, flipTo: 'jazz' },
    { id: 'metal.00034_c', label: 'metal', answer: 'metal', confidencePct: 65.5, sliderMin: -20, sliderMax: 1.5, flipDb: -16.5, flipTo: 'classical' },
    { id: 'metal.00063_a', label: 'metal', answer: 'metal', confidencePct: 64.1, sliderMin: -20, sliderMax: 3.5, flipDb: -14.5, flipTo: 'classical' },
    { id: 'pop.00012_c', label: 'pop', answer: 'disco', confidencePct: 34.3, sliderMin: -20, sliderMax: 0.5, flipDb: 0.5, flipTo: 'pop' },
    { id: 'pop.00076_c', label: 'pop', answer: 'pop', confidencePct: 62.4, sliderMin: -20, sliderMax: 0, flipDb: -3.5, flipTo: 'disco' },
    { id: 'pop.00089_b', label: 'pop', answer: 'pop', confidencePct: 79.1, sliderMin: -20, sliderMax: 0, flipDb: -5, flipTo: 'disco' },
    { id: 'reggae.00055_c', label: 'reggae', answer: 'rock', confidencePct: 38.9, sliderMin: -20, sliderMax: 1, flipDb: -6.5, flipTo: 'jazz' },
    { id: 'reggae.00028_a', label: 'reggae', answer: 'reggae', confidencePct: 64.7, sliderMin: -20, sliderMax: 2.5, flipDb: 2.5, flipTo: 'hiphop' },
    { id: 'reggae.00098_b', label: 'reggae', answer: 'reggae', confidencePct: 47.2, sliderMin: -20, sliderMax: 3, flipDb: -10, flipTo: 'jazz' },
    { id: 'rock.00043_a', label: 'rock', answer: 'pop', confidencePct: 71.3, sliderMin: -20, sliderMax: 0, flipDb: -3.5, flipTo: 'rock' },
    { id: 'rock.00066_c', label: 'rock', answer: 'rock', confidencePct: 67.5, sliderMin: -20, sliderMax: 5.5, flipDb: -13, flipTo: 'jazz' },
    { id: 'rock.00071_a', label: 'rock', answer: 'rock', confidencePct: 43.4, sliderMin: -20, sliderMax: 0, flipDb: -17, flipTo: 'jazz' },
];

export type SweepReference = {
    gainDb: number;
    included: number;
    changed: number;
    /** Most common destination genre, or null at 0 dB. */
    topDestination: string | null;
    /** Its share of the changes, whole percent. */
    topSharePct: number | null;
    excluded: number;
};

export const sweepReference: SweepReference[] = [
    { gainDb: -20, included: 600, changed: 306, topDestination: 'jazz', topSharePct: 50, excluded: 0 },
    { gainDb: -10, included: 600, changed: 191, topDestination: 'reggae', topSharePct: 31, excluded: 0 },
    { gainDb: -6, included: 600, changed: 129, topDestination: 'reggae', topSharePct: 30, excluded: 0 },
    { gainDb: -3, included: 600, changed: 73, topDestination: 'reggae', topSharePct: 29, excluded: 0 },
    { gainDb: 0, included: 600, changed: 0, topDestination: null, topSharePct: null, excluded: 0 },
    { gainDb: 3, included: 201, changed: 12, topDestination: 'blues', topSharePct: 58, excluded: 399 },
    { gainDb: 4.5, included: 124, changed: 18, topDestination: 'blues', topSharePct: 33, excluded: 476 },
    { gainDb: 6, included: 86, changed: 8, topDestination: 'blues', topSharePct: 38, excluded: 514 },
];

/** Accuracy at 0 dB over the test set: 412 / 600. */
export const accuracyReference = { correct: 412, total: 600 };

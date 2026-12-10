/*
 * Notebook-only findings (SPEC section 4) shown on /about. These are the only figures in the app
 * not computed from the exported JSON files. Each comment names the notebook cell it came from.
 */

export const findings = {
    tzanetakisCookAccuracy: 0.61, // published result, Tzanetakis & Cook 2002
    volumeFormula: { measuredMfcc0PerDb: 11.314, theory: 11.314, excerptsChecked: 50, volumeChanges: 175, answerAgreement: 1.0 }, // VOLUME EXPERIMENT, Part A
    mp3: { bitrateKbps: 128, testAccuracy: 0.598, answersChanged: 116, testCount: 600, appExcerptsChanged: 7, appCount: 36 }, // MP3 EFFECT ON THE MODEL
    // EXPERIMENT: 45-FEATURE MODEL vs THE ORIGINAL 48-FEATURE MODEL (same songs, without the 3 volume features)
    volumeFreeModel: {
        featureCount: 45,
        removedFeatures: ['mfcc_0_mean', 'rms_mean', 'rms_std'],
        testAccuracy: 0.647, // app's split; the original's is model.eval.testAccuracy
        otherSplits: { count: 10, meanAccuracyOriginal: 0.672, meanAccuracyVolumeFree: 0.639, meanChange: -0.034, smallestDrop: -0.013, largestDrop: -0.057, splitsWorse: 10 },
        answersChangedByVolume: 0, // at every volume, all 600 test excerpts
        remeasured: { volumeChanges: 175, originalChanged: 49, volumeFreeChanged: 0 }, // VOLUME EXPERIMENT, Part A audio
        agreementWithOriginal: 0.803,
        mp3TestAccuracy: 0.567,
    },
} as const;

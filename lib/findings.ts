/*
 * Notebook-only findings (SPEC section 4) shown on /about. These are the only figures in the app
 * not computed from the exported JSON files. Each comment names the notebook cell it came from.
 */

export const findings = {
    tzanetakisCookAccuracy: 0.61, // published result, Tzanetakis & Cook 2002
    volumeFormula: { measuredMfcc0PerDb: 11.314, theory: 11.314, excerptsChecked: 50, volumeChanges: 175, answerAgreement: 1.0 }, // VOLUME EXPERIMENT, Part A
    mp3: { bitrateKbps: 128, testAccuracy: 0.598, answersChanged: 116, testCount: 600, appExcerptsChanged: 7, appCount: 36 }, // MP3 EFFECT ON THE MODEL
} as const;

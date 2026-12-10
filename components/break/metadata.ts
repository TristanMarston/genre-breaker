/* Copy for the Break it bench (/break/[clipId]). Components live alongside in this folder. */

import { stats, word } from '@/lib/stats';

export const PAGE_TITLE = 'Break it';

export const MACHINE_SAYS = 'The machine says';

/** SPEC section 7, "Instruction text". */
export const INSTRUCTION = {
    agrees: (label: string, conf: string, n: number) =>
        `This clip is labeled ${label}, and the machine agrees (${conf} sure). Turn the volume up or down with the slider below until it changes its mind. Do you think the genre changed? Scroll down to see more details.`,
    disagrees: (label: string, answer: string, conf: string, n: number) =>
        `This clip is labeled ${label}, but the machine says ${answer} (${conf} sure). Turn the volume up or down with the slider below and watch its answer move. Scroll down to see more details.`,
};

/** SPEC section 7, "Flip moment". */
export const FLIP = {
    toLabel: (label: string) => `The machine now agrees with the label: ${label}. Only the volume changed.`,
    other: (genre: string) => `The machine now says ${genre}. Does it sound like ${genre} to you?`,
};

export const TAGS = { label: 'Label', you: 'You' } as const;

export const VOLUME = 'Volume';

export const NO_HEADROOM = 'This recording is already at full volume, so it can only go down.';

/** "Reset" always shows; " to 0 dB" is hidden on the narrowest screens (still read aloud). */
export const RESET = { short: 'Reset', rest: ' to 0 dB' };

export const SHOW_ME = 'Show me';

export const WHY_TITLE = 'Why it changed';

export const WHY_INTRO = `Only ${word(stats.volumeFeatureCount)} of the ${stats.featureCount} measurements depend on volume. Here is how far each one moved, in training standard deviations.`;

export const WHY_AT_ZERO = 'Move the slider to see which measurements change.';

export const WHY_SCORES = (gained: string, top: string, lost?: { delta: string; genre: string }) =>
    lost ? `Volume added ${gained} to ${top}'s score and ${lost.delta} to ${lost.genre}'s.` : `Volume added ${gained} to ${top}'s score.`;

export const SWEEP_TITLE = (n: number) => `What happens to all ${n} excerpts`;

export const SWEEP_INTRO =
    'How the machine changes its answer with different volume adjustments. The percentage shows the share of songs with that genre compared to at 0 dB (gray line).';

export const SWEEP_AT_ZERO = (n: number) => `Move the slider to see what volume does to all ${n}.`;

export const SWEEP_SENTENCE = (db: string, share: string, n: number, top?: { genre: string; share: string }) =>
    `At ${db}, ${share} of the ${n} testing excerpts change genre.` + (top ? ` Most move to ${top.genre} (${top.share} of changes).` : '');

export const SWEEP_EXCLUDED = (n: number) => `${n} excerpts left out because they would distort at this level.`;

export const SWEEP_LOADING = 'Loading the held-out excerpts…';

export const SWEEP_ERROR = "The held-out excerpts didn't load.";

export const RETRY = 'Try again';

export const OTHERS_TITLE = 'Other excerpts to break';

export const OTHER_LINK = (label: string) => `Labeled ${label}`;

export const BACK_TO_RESULTS = 'Back to your results';

export const ALL_EXCERPTS = 'All Break it excerpts';

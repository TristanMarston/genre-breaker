/* Copy for the reveal (/results). Components live in Results.tsx. */

import { count, stats } from '@/lib/stats';

export const TITLE = 'How your answers compare';

/** The three comparisons, top to bottom. `n of total` is set in bold between before and after. */
export const COMPARISONS = [
    { key: 'youMatchLabel', before: 'You agreed with the labels on', after: '.' },
    { key: 'youMatchMachine', before: 'You agreed with the machine on', after: '.' },
    { key: 'machineMatchLabel', before: 'The machine agreed with the labels on', after: '.' },
] as const;

export const BREAKDOWN_TITLE = 'Excerpt by excerpt';

export const COLUMNS = { you: 'You', label: 'Label', machine: 'Machine' } as const;

export const LABEL_NOTE = "The dataset's answer";

export const MATCHES = 'Matches label';

export const DIFFERS = 'Differs from label';

export const SHOW_PROBS = "Show the machine's probabilities";

export const HIDE_PROBS = "Hide the machine's probabilities";

export const PROBS_NOTE = 'How sure the machine is of each genre, at the original volume.';

export const BREAK_IT = 'Break it';

export const CLOSING = 'See if you can make the machine change its mind.';

export const TRY_BREAK_IT = 'Try Break it';

export const PLAY_AGAIN = 'Play again';

/** The aside under the summary that says what "the machine" is. Facts from SPEC section 4. */
export const MACHINE_TITLE = 'Curious what the machine is?';

export const MACHINE_BODY =
    `A simple classifier trained on ${count(stats.trainExcerpts)} excerpts from the same dataset, but it doesn't hear like a human. It sees ${stats.featureCount} numbers measured from the sound, like brightness and loudness, and picks the genre that best fits those numbers.`

export const MACHINE_LINK = 'How it works';

export const MACHINE_HREF = '/about#the-machine';

/* Copy and settings for the landing page (/). Components live in Landing.tsx. */

import { ROUND_SIZE } from '@/lib/game';

export const STEPS = [
    `Listen to ${ROUND_SIZE} short excerpts and guess a genre for each.`,
    "Compare your answers with the dataset's labels and a trained classifier.",
    'See if you can make the classifier change its mind.',
] as const;

export const COURSE = 'MUSIC 128 · Music and Data · UC Berkeley · Fall 2026';

export const LINKS = [
    { href: '/break', label: 'Try out Break it' },
    { href: '/about', label: 'About' },
] as const;

/** How long each genre holds the page colour, in milliseconds. */
export const CYCLE_MS = 2500;

/** Small note under Start. */
export const HEADPHONES = 'Headphones recommended.';

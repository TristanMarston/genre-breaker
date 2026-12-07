'use client';

import { useSyncExternalStore, type CSSProperties, type FocusEvent as ReactFocusEvent, type PointerEvent as ReactPointerEvent } from 'react';

/*
 * Pieces every route shares: the genre-colour helper, the page ground, the press-shadow button
 * style (design/DESIGN.md, Elevation & Depth) and the reduced-motion hook.
 */

/** A genre's colour as a CSS value. Genre names come from model.json. */
export const genreColor = (genre: string) => `var(--color-genre-${genre})`;

/** Sets the page ground; children read it as var(--ground). */
export const groundStyle = (ground: string) => ({ '--ground': ground }) as CSSProperties;

/** The full-page ground: fills the body, fades between colours, themes text selection. */
export const groundClass =
    'flex flex-1 flex-col bg-(--ground) text-ink transition-colors duration-700 ease-out-expo selection:bg-ink selection:text-(color:--ground) motion-reduce:transition-none';

/* Buttons: 1.5px ink border on the page colour, with an offset ink shadow they press into. */
export const pressable =
    'cursor-pointer border-[1.5px] border-ink bg-(--ground) transition-[box-shadow,translate,background-color,color,opacity] duration-300 ease-out-expo hover:-translate-x-px hover:-translate-y-px active:translate-x-[3px] active:translate-y-[3px] active:shadow-none motion-reduce:transition-none';
export const shadowLarge = 'shadow-[4px_4px_0_var(--color-ink)] hover:shadow-[5px_5px_0_var(--color-ink)]';
export const shadowSmall = 'shadow-[3px_3px_0_var(--color-ink)] hover:shadow-[4px_4px_0_var(--color-ink)]';
/** Disabled buttons: faded, flat, and inert to hover and press. */
export const pressableDisabled =
    'disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:shadow-none disabled:active:translate-x-0 disabled:active:translate-y-0';

const REDUCED = '(prefers-reduced-motion: reduce)';

function subscribeReduced(onChange: () => void) {
    const query = matchMedia(REDUCED);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
}

export function useReducedMotion() {
    return useSyncExternalStore(subscribeReduced, () => matchMedia(REDUCED).matches, () => false);
}

/*
 * Focus rings for keyboard users only. Space and Enter are global shortcuts on /play, and pressing
 * them after a click would otherwise draw the ring on the clicked control. Spread `pointerFocus` on
 * the control and add `pointerFocusClass`: focus that came from a click or tap hides its ring until
 * the control loses focus; focus from Tab keeps it.
 */
export const pointerFocus = {
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
        e.currentTarget.dataset.pointerFocus = '';
    },
    onBlur: (e: ReactFocusEvent<HTMLElement>) => {
        delete e.currentTarget.dataset.pointerFocus;
    },
};
export const pointerFocusClass = 'data-pointer-focus:focus-visible:outline-none';

/*
 * A solid ink button (the page's one primary action, e.g. Try Break it): ink fill, label in the page
 * colour, and the press shadow set off by a thin ring of the page colour so fill and shadow read apart.
 */
export const pressableSolid =
    'cursor-pointer border-[1.5px] border-ink bg-ink text-(color:--ground) shadow-[0_0_0_1.5px_var(--ground),5px_5px_0_1.5px_var(--color-ink)] transition-[box-shadow,translate,color] duration-300 ease-out-expo hover:-translate-x-px hover:-translate-y-px hover:shadow-[0_0_0_1.5px_var(--ground),6px_6px_0_1.5px_var(--color-ink)] active:translate-x-[4px] active:translate-y-[4px] active:shadow-[0_0_0_1.5px_var(--ground)] motion-reduce:transition-none';

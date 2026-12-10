/* Copy and structure for /about. Section bodies live in sections.tsx; components in prose.tsx. */

export const TITLE = 'About';

/** The opening block. It has no header of its own; its id is for linking (/about#why). */
export const WHY_ID = 'why';

/**
 * The sections, in page order. Titles are working titles and may change; ids are fixed because
 * other pages link to them (/results links to #the-machine).
 */
export const SECTIONS = [
    { id: 'the-machine', title: 'How the machine works' },
    { id: 'volume-effect', title: 'Why volume breaks it' },
    { id: 'data', title: 'Details about the data' },
    { id: 'credits', title: 'Credits' },
] as const;

export type SectionId = (typeof SECTIONS)[number]['id'];

export const BACK_TO_RESULTS = 'Back to your results';

export const BREAK_IT = 'Break it';

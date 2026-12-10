'use client';

import { Children, createContext, useContext, type ReactNode } from 'react';

/*
 * Long-form building blocks for /about, in the site's type and ink:
 *   <Section id title>  a linkable h2 section (/about#id); jumps land with room above the header
 *   <Text>              one body paragraph, 65ch max; links, <strong> and <em> work inside
 *   <BulletList>        ink-dot bullets, or circled numbers with `numbered`; one level of nesting
 *   <Draft>             marks placeholder content as faint italics until the real text is written
 */

const linkStyles = '[&_a]:font-bold [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-[0.2em] [&_a:hover]:decoration-2';

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
    return (
        <section id={id} aria-labelledby={`${id}-title`} className='mt-16 scroll-mt-10'>
            <h2 id={`${id}-title`} className='type-heading text-balance'>
                {title}
            </h2>
            <div className='mt-4 grid gap-4'>{children}</div>
        </section>
    );
}

export function Text({ children }: { children: ReactNode }) {
    return <p className={`type-body max-w-[65ch] ${linkStyles}`}>{children}</p>;
}

export function Footnote({ children }: { children: ReactNode }) {
    return <p className={`type-footnote max-w-[65ch] ${linkStyles}`}>{children}</p>;
}

/* ------------------------------------------------------------------ lists */

type ListContext = { numbered: boolean; index: number };
const ItemContext = createContext<ListContext>({ numbered: false, index: 0 });

/** Wrap <BulletList.Item> children. `numbered` swaps the dots for circled numbers (steps). */
export function BulletList({ numbered = false, children }: { numbered?: boolean; children: ReactNode }) {
    const List = numbered ? 'ol' : 'ul';
    return (
        <List className={`grid max-w-[65ch] ${numbered ? 'gap-3' : 'gap-2'}`}>
            {Children.map(children, (child, index) => (
                <ItemContext.Provider value={{ numbered, index }}>{child}</ItemContext.Provider>
            ))}
        </List>
    );
}

function Item({ children }: { children: ReactNode }) {
    const { numbered, index } = useContext(ItemContext);
    return (
        <li className={`type-body flex items-start ${numbered ? 'gap-3' : 'gap-3 pl-1'} ${linkStyles}`}>
            {numbered ? (
                <span
                    aria-hidden
                    className='flex size-7 shrink-0 items-center justify-center pt-0.5 pr-0.5 rounded-full font-display text-sm leading-none font-bold ring-[1.5px] ring-ink'
                >
                    {index + 1}
                </span>
            ) : (
                <span aria-hidden className='mt-[0.7em] size-1.5 shrink-0 rounded-full bg-ink' />
            )}
            {/* Nested lists sit inside the item's text column. */}
            <div className={`min-w-0 flex-1 [&>ol]:mt-2 [&>ul]:mt-2 ${numbered ? 'pt-0.5' : ''}`}>{children}</div>
        </li>
    );
}

BulletList.Item = Item;

/* ------------------------------------------------------------------ placeholders */

/** Placeholder content: faint italics so it never passes for finished copy. Delete when writing. */
export function Draft({ children }: { children: ReactNode }) {
    return <div className='grid gap-4 text-ink-2'>{children}</div>;
}

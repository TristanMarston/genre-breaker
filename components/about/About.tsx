'use client';

import Link from 'next/link';
import { useGame } from '@/lib/game';
import { groundClass, groundStyle } from '@/components/ui';
import { COURSE } from '@/components/landing/metadata';
import { Section } from './prose';
import { SECTION_BODIES, Why } from './sections';
import { BACK_TO_RESULTS, BREAK_IT, SECTIONS, TITLE, WHY_ID } from './metadata';

/*
 * /about (SPEC section 7): a reading page on the unlit ground in a 720px column. The title, an
 * unheaded opening block (#why), then one linkable section per topic (/about#the-machine, …).
 * Jumping to a section leaves room above its header.
 */

const linkClass =
    'text-control font-bold underline decoration-1 underline-offset-[0.2em] transition-[text-decoration-thickness] hover:decoration-2';

export default function About() {
    const { hydrated, isComplete } = useGame();

    return (
        <div style={groundStyle('var(--color-unlit)')} className={groundClass}>
            <header className='mx-auto flex w-full max-w-280 flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 pt-6 md:px-10'>
                <Link href='/' className='font-display text-lg font-extrabold tracking-[-0.01em] [font-stretch:125%]'>
                    Genre Breaker
                </Link>
                <nav aria-label='About'>
                    <ul className='flex flex-wrap gap-x-6 gap-y-1'>
                        {hydrated && isComplete && (
                            <li>
                                <Link href='/results' className={linkClass}>
                                    {BACK_TO_RESULTS}
                                </Link>
                            </li>
                        )}
                        <li>
                            <Link href='/break' className={linkClass}>
                                {BREAK_IT}
                            </Link>
                        </li>
                    </ul>
                </nav>
            </header>

            <main className='mx-auto w-full max-w-180 flex-1 px-4 pt-10 pb-20 md:px-10 md:pt-14'>
                <h1 className='type-title'>{TITLE}</h1>

                <div id={WHY_ID} className='mt-6 scroll-mt-10'>
                    <Why />
                </div>

                {SECTIONS.map((s) => (
                    <Section key={s.id} id={s.id} title={s.title}>
                        {SECTION_BODIES[s.id]()}
                    </Section>
                ))}
            </main>

            <footer className='mx-auto w-full max-w-180 px-4 pb-6 md:px-10'>
                <p className='type-label border-t border-rule pt-4 font-normal text-ink-2'>{COURSE}</p>
            </footer>
        </div>
    );
}

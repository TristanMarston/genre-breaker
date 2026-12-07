import type { Metadata } from 'next';
import { Anybody, Atkinson_Hyperlegible_Next, Martian_Mono } from 'next/font/google';
import { GameProvider } from '@/lib/game';
import './globals.css';

// The three design-system faces. globals.css maps them to font-display, font-sans and font-mono.
const anybody = Anybody({
    variable: '--font-anybody',
    subsets: ['latin'],
    axes: ['wdth'],
});

const atkinson = Atkinson_Hyperlegible_Next({
    variable: '--font-atkinson',
    subsets: ['latin'],
});

const martian = Martian_Mono({
    variable: '--font-martian',
    subsets: ['latin'],
    axes: ['wdth'],
});

export const metadata: Metadata = {
    title: 'Genre Breaker MUSIC 128',
    description: 'Final project for MUSIC 128 (UCB)',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
    return (
        <html
            lang='en'
            className={`${anybody.variable} ${atkinson.variable} ${martian.variable} h-full antialiased`}
        >
            <body className='min-h-full flex flex-col'>
                <GameProvider>{children}</GameProvider>
            </body>
        </html>
    );
}

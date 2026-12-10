import type { Metadata } from 'next';
import About from '@/components/about/About';

export const metadata: Metadata = { title: 'About - Genre Breaker' };

export default function AboutPage() {
    return <About />;
}

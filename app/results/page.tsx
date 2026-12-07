import type { Metadata } from 'next';
import { model } from '@/lib/data';
import Results from '@/components/results/Results';

export const metadata: Metadata = { title: 'How your answers compare - Genre Breaker' };

export default function ResultsPage() {
    return <Results genres={model.genres} />;
}

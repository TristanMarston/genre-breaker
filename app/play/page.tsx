import type { Metadata } from 'next';
import { model } from '@/lib/data';
import Play from '@/components/play/Play';

export const metadata: Metadata = { title: 'What genre is this? - Genre Breaker' };

export default function PlayPage() {
    return <Play genres={model.genres} />;
}

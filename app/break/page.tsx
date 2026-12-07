import type { Metadata } from 'next';
import { model } from '@/lib/data';
import Picker from '@/components/picker/Picker';

export const metadata: Metadata = { title: 'Break it - Genre Breaker' };

export default function BreakPage() {
    return <Picker genres={model.genres} />;
}

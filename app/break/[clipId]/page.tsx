import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { clips, getClip, model } from '@/lib/data';
import Bench from '@/components/break/Bench';

// All 36 app excerpts get a bench (SPEC section 3); any other id is a 404.
export function generateStaticParams() {
    return clips.map((c) => ({ clipId: c.id }));
}

export async function generateMetadata({ params }: PageProps<'/break/[clipId]'>): Promise<Metadata> {
    const clip = getClip((await params).clipId);
    return { title: clip ? `Break it: labeled ${model.genres[clip.label]} - Genre Breaker` : 'Genre Breaker' };
}

// Reading params inside <Suspense> keeps navigation between excerpts instant (Cache Components).
export default function BreakClipPage({ params }: PageProps<'/break/[clipId]'>) {
    return (
        <Suspense fallback={<div className='flex-1 bg-unlit' />}>
            <ClipBench params={params} />
        </Suspense>
    );
}

async function ClipBench({ params }: { params: PageProps<'/break/[clipId]'>['params'] }) {
    const clip = getClip((await params).clipId);
    if (!clip) notFound();
    // Keyed so moving between excerpts starts each bench fresh at 0 dB.
    return <Bench key={clip.id} clipId={clip.id} genres={model.genres} />;
}

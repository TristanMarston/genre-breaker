import type { Metadata } from 'next';
import Design from '@/design/Design';
import model from '@/public/data/model.json';
import clips from '@/public/data/clips.json';

export const metadata: Metadata = {
    title: 'Design system · Genre Breaker',
    robots: { index: false },
};

// The sample excerpt the showcase typesets: the first Break it clip in the spec's reference table.
const SAMPLE_ID = 'hiphop.00062_b';

export default function DesignPage() {
    const sample = clips.find((c) => c.id === SAMPLE_ID);
    if (!sample) throw new Error(`Sample clip ${SAMPLE_ID} missing from clips.json`);

    return (
        <Design
            genres={model.genres}
            sample={{ id: sample.id, label: sample.label, probs: sample.pythonProbs, flipDb: -6, flipTo: 'reggae' }}
        />
    );
}

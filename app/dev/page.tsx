import type { Metadata } from 'next';
import Parity from './Parity';
import DevControls from './DevControls';

export const metadata: Metadata = {
    title: 'Dev checks · Genre Breaker',
    robots: { index: false },
};

// Not linked anywhere (SPEC section 7). Parity checks for lib/model.ts, plus manual test
// panels for lib/audio.ts and lib/game.tsx until real components exist.
export default function DevPage() {
    return (
        <main className='flex-1 py-16'>
            <div className='mx-auto grid max-w-280 gap-16 px-4 md:px-10'>
                <header className='grid gap-3'>
                    <h1 className='type-heading'>Dev checks</h1>
                    <p className='type-body max-w-[62ch] text-ink-2'>
                        Every parity requirement in SPEC section 6 and every reference value in section 15, computed
                        live from the exported data with lib/model.ts.
                    </p>
                </header>
                <Parity />
                <DevControls />
            </div>
        </main>
    );
}

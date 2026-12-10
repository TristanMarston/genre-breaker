'use client';

import { useMemo, type ReactNode } from 'react';
import { model, type TestSet } from '@/lib/data';
import { prepareSweep, type Sweep } from '@/lib/model';
import { useTestSet } from '@/lib/useTestSet';

/*
 * A figure computed live from testset.json, for prose: <Live>{(sweep) => …}</Live>. Shows "…"
 * while the test set loads and "—" if it fails, so a number is never invented. The prepared sweep
 * is shared by every <Live> on the page.
 */

const sweeps = new WeakMap<TestSet, Sweep>();

function useSweep(): Sweep | null | 'error' {
    const state = useTestSet();
    return useMemo(() => {
        if (state.status === 'error') return 'error';
        if (state.status !== 'ready') return null;
        let sweep = sweeps.get(state.testSet);
        if (!sweep) {
            sweep = prepareSweep(model, state.testSet);
            sweeps.set(state.testSet, sweep);
        }
        return sweep;
    }, [state]);
}

export default function Live({ children }: { children: (sweep: Sweep) => ReactNode }) {
    const sweep = useSweep();
    if (sweep === 'error') return <span title="The held-out excerpts didn't load">—</span>;
    if (!sweep) return <span aria-busy='true'>…</span>;
    return <>{children(sweep)}</>;
}

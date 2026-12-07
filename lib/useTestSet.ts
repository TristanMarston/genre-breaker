'use client';

/*
 * React access to testset.json. Kept apart from lib/data.ts so server components can import
 * data.ts (for `model` and `clips`) without pulling in a client-only hook.
 *
 * The server and the first client render always see { status: 'loading' }: the file is fetched
 * in the browser after mount, so a page that needs it shows a short loading state first.
 */

import { useSyncExternalStore } from 'react';
import { loadTestSet, type TestSet } from './data';

export type TestSetState =
    | { status: 'loading' }
    | { status: 'ready'; testSet: TestSet }
    | { status: 'error'; error: Error; retry: () => void };

const LOADING: TestSetState = { status: 'loading' };

let state: TestSetState = LOADING;
const listeners = new Set<() => void>();

function set(next: TestSetState) {
    state = next;
    listeners.forEach((l) => l());
}

let inFlight = false;

function start() {
    if (inFlight) return;
    inFlight = true;
    set(LOADING);
    loadTestSet().then(
        (testSet) => {
            inFlight = false;
            set({ status: 'ready', testSet });
        },
        (error: Error) => {
            inFlight = false;
            set({ status: 'error', error, retry: start });
        },
    );
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    if (state.status === 'loading') start();
    return () => {
        listeners.delete(listener);
    };
}

/** The test set's loading state. Starts the (shared, once-only) fetch on first use. */
export function useTestSet(): TestSetState {
    return useSyncExternalStore(
        subscribe,
        () => state,
        () => LOADING,
    );
}

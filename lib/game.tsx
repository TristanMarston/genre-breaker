'use client';

/*
 * Quiz state (SPEC section 8): the current round of 10 excerpts and the answers locked so far.
 *
 * Saved to sessionStorage under `gb.round.v1` on every change, so a mid-quiz refresh keeps the
 * round. If storage is unavailable (private mode, blocked), the round lives in memory only.
 *
 * sessionStorage only exists in the browser, so the server render and the first client render
 * see `hydrated: false` and no round. Pages must wait for `hydrated` before deciding there is no
 * round (e.g. before /results redirects to /play).
 */

import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { getClip, model, quizClips, type Clip } from './data';
import { predict, type Prediction } from './model';

export type Round = {
    /** The round's excerpts, in play order. */
    clipIds: string[];
    /** clipId → genre index. Locked answers only; a locked answer never changes. */
    answers: Record<string, number>;
    /** ISO timestamp. */
    startedAt: string;
};

export const ROUND_SIZE = 10;
const STORAGE_KEY = 'gb.round.v1';

/* ------------------------------------------------------------------ helpers */

/** Index of the first unanswered excerpt, or −1 when every excerpt has an answer. */
export function currentIndex(round: Round): number {
    return round.clipIds.findIndex((id) => !(id in round.answers));
}

export function isComplete(round: Round | null | undefined): boolean {
    return !!round && currentIndex(round) === -1;
}

/** A stored value is only trusted if it is a well-formed round over today's quiz clips. */
function parseRound(value: unknown): Round | null {
    if (!value || typeof value !== 'object') return null;
    const { clipIds, answers, startedAt } = value as Partial<Round>;
    if (!Array.isArray(clipIds) || clipIds.length !== ROUND_SIZE || new Set(clipIds).size !== ROUND_SIZE) return null;
    if (!clipIds.every((id) => typeof id === 'string' && getClip(id)?.role === 'quiz')) return null;
    if (!answers || typeof answers !== 'object' || typeof startedAt !== 'string') return null;
    // Answers are locked in order, so they must cover a prefix of clipIds and nothing else.
    const answered = Object.keys(answers);
    // n distinct keys, each at a position below n, are exactly the first n clips.
    if (!answered.every((id) => clipIds.includes(id) && clipIds.indexOf(id) < answered.length)) return null;
    for (const id of answered) {
        const g = answers[id];
        if (!Number.isInteger(g) || g < 0 || g >= model.genres.length) return null;
    }
    return { clipIds: [...clipIds], answers: { ...answers }, startedAt };
}

/** Fisher–Yates on a copy. */
function shuffle<T>(items: readonly T[]): T[] {
    const out = items.slice();
    for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
}

/* ------------------------------------------------------------------ store */

let round: Round | null = null;
let loaded = false;
const listeners = new Set<() => void>();

function readStorage(): Round | null {
    try {
        const raw = window.sessionStorage.getItem(STORAGE_KEY);
        return raw ? parseRound(JSON.parse(raw)) : null;
    } catch {
        return null;
    }
}

function writeStorage(value: Round | null) {
    try {
        if (value) window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
        else window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
        // storage unavailable: memory only
    }
}

function getSnapshot(): Round | null {
    if (!loaded) {
        round = readStorage();
        loaded = true;
    }
    return round;
}

function commit(next: Round | null) {
    round = next;
    loaded = true;
    writeStorage(next);
    listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

/** Starts a new round: 10 of the quiz clips at random, without replacement. Replaces any round. */
function startRound(): Round {
    const next: Round = {
        clipIds: shuffle(quizClips)
            .slice(0, ROUND_SIZE)
            .map((c) => c.id),
        answers: {},
        startedAt: new Date().toISOString(),
    };
    commit(next);
    return next;
}

/**
 * Locks an answer for the current excerpt. Ignored (returns false) if there is no round, the
 * clip is not the current one, it is already answered, or the genre index is invalid.
 */
function lockAnswer(clipId: string, genre: number): boolean {
    const r = getSnapshot();
    if (!r) return false;
    const index = currentIndex(r);
    if (index === -1 || r.clipIds[index] !== clipId) return false;
    if (!Number.isInteger(genre) || genre < 0 || genre >= model.genres.length) return false;
    commit({ ...r, answers: { ...r.answers, [clipId]: genre } });
    return true;
}

/* ------------------------------------------------------------------ context */

export type Game = {
    /** False on the server and the first client render, before sessionStorage has been read. */
    hydrated: boolean;
    round: Round | null;
    /** Position of the excerpt to answer next (0–9), or −1 when the round is complete or absent. */
    currentIndex: number;
    /** The excerpt to answer next, or null. */
    currentClip: Clip | null;
    /** The excerpt after the current one (for preloading its audio), or null. */
    nextClip: Clip | null;
    /** All 10 excerpts have answers. */
    isComplete: boolean;
    startRound: () => Round;
    lockAnswer: (clipId: string, genre: number) => boolean;
};

const GameContext = createContext<Game | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
    const snapshot = useSyncExternalStore<Round | null | undefined>(subscribe, getSnapshot, () => undefined);

    const game = useMemo<Game>(() => {
        const r = snapshot ?? null;
        const index = r ? currentIndex(r) : -1;
        const clipAt = (i: number) => (r && i >= 0 && i < r.clipIds.length ? (getClip(r.clipIds[i]) ?? null) : null);
        return {
            hydrated: snapshot !== undefined,
            round: r,
            currentIndex: index,
            currentClip: clipAt(index),
            nextClip: index === -1 ? null : clipAt(index + 1),
            isComplete: isComplete(r),
            startRound,
            lockAnswer,
        };
    }, [snapshot]);

    return <GameContext.Provider value={game}>{children}</GameContext.Provider>;
}

/** The quiz state. Must be used inside <GameProvider> (mounted in app/layout.tsx). */
export function useGame(): Game {
    const game = useContext(GameContext);
    if (!game) throw new Error('useGame() must be used inside <GameProvider>.');
    return game;
}

/* ------------------------------------------------------------------ results */

export type ResultRow = {
    clip: Clip;
    /** Your locked answer (genre index). */
    answer: number;
    /** The dataset's label (genre index). */
    label: number;
    /** The machine at 0 dB. */
    machine: Prediction;
    youMatchLabel: boolean;
    machineMatchLabel: boolean;
    youMatchMachine: boolean;
};

export type RoundSummary = {
    rows: ResultRow[];
    total: number;
    /** "You vs. the labels". */
    youVsLabel: number;
    /** "Machine vs. the labels". */
    machineVsLabel: number;
    /** "You vs. the machine". */
    youVsMachine: number;
};

/** The /results comparison for a complete round. The machine's answers are computed here, at 0 dB. */
export function summariseRound(r: Round): RoundSummary {
    const rows = r.clipIds.flatMap((id): ResultRow[] => {
        const clip = getClip(id);
        const answer = r.answers[id];
        if (!clip || answer === undefined) return [];
        const machine = predict(model, clip.features);
        return [
            {
                clip,
                answer,
                label: clip.label,
                machine,
                youMatchLabel: answer === clip.label,
                machineMatchLabel: machine.answer === clip.label,
                youMatchMachine: answer === machine.answer,
            },
        ];
    });
    const count = (f: (row: ResultRow) => boolean) => rows.filter(f).length;
    return {
        rows,
        total: rows.length,
        youVsLabel: count((row) => row.youMatchLabel),
        machineVsLabel: count((row) => row.machineMatchLabel),
        youVsMachine: count((row) => row.youMatchMachine),
    };
}

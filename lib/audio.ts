'use client';

/*
 * The Web Audio engine (SPEC section 9). One AudioContext for the whole app, one sound at a time.
 *
 *   AudioBufferSourceNode → GainNode → destination
 *
 * No compressor, limiter or normalisation: what plays must match the features the model saw.
 * Nothing here guards against distortion; the slider's safe range (lib/model.ts) is the only guard.
 *
 * Browser only. Call `unlockAudio()` (or `play`/`toggle`) inside a user gesture: iOS Safari only
 * lets an AudioContext start from one.
 */

import { useSyncExternalStore } from 'react';
import { dbToGain } from './model';

/* ------------------------------------------------------------------ context */

let ctx: AudioContext | null = null;
let output: GainNode | null = null;
let gainDb = 0;

function context(): { ctx: AudioContext; output: GainNode } {
    if (!ctx || !output) {
        const Ctor = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) throw new Error('This browser cannot play audio (no Web Audio support).');
        ctx = new Ctor();
        output = ctx.createGain();
        output.connect(ctx.destination);
    }
    return { ctx, output };
}

/**
 * Creates or resumes the app's AudioContext. Call it synchronously inside a user gesture
 * (the Start button, the first Play). Safe to call repeatedly.
 */
export function unlockAudio(): Promise<void> {
    const { ctx } = context();
    return ctx.state === 'running' ? Promise.resolve() : ctx.resume();
}

/* ------------------------------------------------------------------ loading (LRU of 12) */

const MAX_BUFFERS = 12;

/** Decoded buffers by URL; Map order is recency (oldest first). */
const buffers = new Map<string, Promise<AudioBuffer>>();
/** Fetched but not yet decoded (preloads made before the context exists). */
const pendingBytes = new Map<string, Promise<ArrayBuffer>>();

function fetchBytes(url: string): Promise<ArrayBuffer> {
    let bytes = pendingBytes.get(url);
    if (!bytes) {
        bytes = fetch(url).then((res) => {
            if (!res.ok) throw new Error(`Could not load ${url} (HTTP ${res.status}).`);
            return res.arrayBuffer();
        });
        bytes.catch(() => pendingBytes.delete(url));
        pendingBytes.set(url, bytes);
        while (pendingBytes.size > MAX_BUFFERS) pendingBytes.delete(pendingBytes.keys().next().value!);
    }
    return bytes;
}

function loadBuffer(url: string): Promise<AudioBuffer> {
    const cached = buffers.get(url);
    if (cached) {
        buffers.delete(url);
        buffers.set(url, cached);
        return cached;
    }
    const { ctx } = context();
    const buffer = fetchBytes(url).then((bytes) => {
        pendingBytes.delete(url); // decodeAudioData detaches the bytes; they can't be reused
        return ctx.decodeAudioData(bytes);
    });
    buffer.catch(() => buffers.delete(url));
    buffers.set(url, buffer);
    while (buffers.size > MAX_BUFFERS) buffers.delete(buffers.keys().next().value!);
    return buffer;
}

/**
 * Starts downloading an excerpt so its Play is instant (use for the next quiz excerpt only).
 * Before the AudioContext exists this only fetches the bytes; decoding waits for the first play.
 */
export function preload(url: string): void {
    if (buffers.has(url)) return;
    const load = ctx ? loadBuffer(url) : fetchBytes(url);
    load.catch(() => {}); // a failed preload is retried by play()
}

/* ------------------------------------------------------------------ playback state */

export type PlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error';

export type PlaybackState = {
    /** The excerpt this state is about; null when idle. */
    url: string | null;
    status: PlaybackStatus;
    loop: boolean;
    /** Plain message when status is 'error'. */
    error?: string;
};

const IDLE: PlaybackState = { url: null, status: 'idle', loop: false };

let state: PlaybackState = IDLE;
const listeners = new Set<() => void>();

function setState(next: PlaybackState) {
    state = next;
    listeners.forEach((l) => l());
}

type Current = {
    url: string;
    buffer: AudioBuffer;
    loop: boolean;
    /** Playing node, or null while paused or ended. */
    source: AudioBufferSourceNode | null;
    /** ctx.currentTime when the current source started. */
    startedAt: number;
    /** Position in the buffer (s) the current source started from, or the paused position. */
    offset: number;
};

let current: Current | null = null;
/** Bumped by every play/stop so a slow load that finishes late never starts a stale sound. */
let request = 0;

function stopSource() {
    const source = current?.source;
    if (!current || !source) return;
    current.source = null;
    source.onended = null;
    try {
        source.stop();
    } catch {
        // already stopped
    }
    source.disconnect();
}

function startSource(c: Current, offset: number) {
    const { ctx, output } = context();
    const source = ctx.createBufferSource();
    source.buffer = c.buffer;
    source.loop = c.loop;
    source.connect(output);
    source.onended = () => {
        if (current !== c || c.source !== source) return;
        c.source = null;
        c.offset = 0;
        setState({ url: c.url, status: 'ended', loop: c.loop });
    };
    source.start(0, offset);
    c.source = source;
    c.startedAt = ctx.currentTime;
    c.offset = offset;
    current = c;
    setState({ url: c.url, status: 'playing', loop: c.loop });
}

/* ------------------------------------------------------------------ controls */

export type PlayOptions = {
    /** Loop until stopped (Break it). Default false (quiz). */
    loop?: boolean;
    /** Gain to start at, in dB. Default: the last value given to setGainDb (0 at first). */
    gainDb?: number;
};

/**
 * Plays an excerpt from the start, stopping whatever was playing. Call from a user gesture.
 * Resolves once playback has started (or failed; failures land in the playback state).
 */
export async function play(url: string, options: PlayOptions = {}): Promise<void> {
    const loop = options.loop ?? false;
    const id = ++request;
    let resume: Promise<void>;
    try {
        resume = unlockAudio(); // synchronously, while still inside the gesture
    } catch (error) {
        setState({ url, status: 'error', loop, error: (error as Error).message });
        return;
    }
    stopSource();
    current = null;
    setGainDb(options.gainDb ?? gainDb, { immediate: true });
    setState({ url, status: 'loading', loop });
    try {
        const [buffer] = await Promise.all([loadBuffer(url), resume]);
        if (id !== request) return;
        startSource({ url, buffer, loop, source: null, startedAt: 0, offset: 0 }, 0);
    } catch (error) {
        if (id !== request) return;
        setState({ url, status: 'error', loop, error: error instanceof Error ? error.message : String(error) });
    }
}

/** Pauses at the current position. */
export function pause(): void {
    if (!current?.source || state.status !== 'playing') return;
    const position = getPosition();
    stopSource();
    current.offset = position;
    setState({ url: current.url, status: 'paused', loop: current.loop });
}

/** Resumes a paused excerpt from where it stopped. Call from a user gesture. */
export function resume(): void {
    if (!current || state.status !== 'paused') return;
    request++;
    void unlockAudio();
    startSource(current, current.offset);
}

/**
 * The quiz's Play button and Space key: pauses while playing, resumes while paused, and
 * otherwise (finished, idle, a different excerpt, an error) plays from 0 s.
 */
export function toggle(url: string, options: PlayOptions = {}): void {
    if (state.url === url && state.status === 'playing') pause();
    else if (state.url === url && state.status === 'paused') resume();
    else if (state.url === url && state.status === 'loading') return;
    else void play(url, options);
}

/**
 * Jumps to `seconds` in the current excerpt (the quiz's time slider). Playing stays playing from
 * the new position; paused or finished becomes paused there, so Play resumes from it. Ignored while
 * nothing is loaded.
 */
export function seek(seconds: number): void {
    if (!current) return;
    const duration = current.buffer.duration;
    const position = Math.min(Math.max(seconds, 0), Math.max(duration - 0.01, 0));
    if (state.status === 'playing') {
        request++;
        stopSource();
        startSource(current, position);
    } else if (state.status === 'paused' || state.status === 'ended') {
        current.offset = position;
        setState({ url: current.url, status: 'paused', loop: current.loop });
    }
}

/** Stops playback and forgets the current excerpt. Call when leaving a page that plays audio. */
export function stop(): void {
    request++;
    stopSource();
    current = null;
    setState(IDLE);
}

/**
 * Sets the volume in dB. Changes glide (time constant 20 ms) so dragging never clicks;
 * `immediate` jumps straight there (used when a new excerpt starts).
 */
export function setGainDb(db: number, { immediate = false }: { immediate?: boolean } = {}): void {
    gainDb = db;
    if (!ctx || !output) return; // applied when playback starts
    const target = dbToGain(db);
    const param = output.gain;
    param.cancelScheduledValues(ctx.currentTime);
    if (immediate) param.setValueAtTime(target, ctx.currentTime);
    else param.setTargetAtTime(target, ctx.currentTime, 0.02);
}

/** Current position in seconds (0 when nothing is loaded). Read it in a rAF loop for progress. */
export function getPosition(): number {
    if (!current || !ctx) return 0;
    if (!current.source) return current.offset;
    const elapsed = current.offset + ctx.currentTime - current.startedAt;
    const duration = current.buffer.duration;
    return current.loop ? elapsed % duration : Math.min(elapsed, duration);
}

/** Length of the current excerpt in seconds (0 when nothing is loaded). */
export function getDuration(): number {
    return current?.buffer.duration ?? 0;
}

/* ------------------------------------------------------------------ React */

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

/** The app's playback state. Compare `url` with an excerpt's audio URL to know if it is the one playing. */
export function usePlayback(): PlaybackState {
    return useSyncExternalStore(
        subscribe,
        () => state,
        () => IDLE,
    );
}

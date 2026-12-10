'use client';

import type { ReactNode } from 'react';
import { model } from '@/lib/data';
import { formatDb, formatPercent, sweepAt } from '@/lib/model';
import { count, pct1, stats, word } from '@/lib/stats';
import Live from './Live';
import { BulletList, Draft, Text } from './prose';
import type { SectionId } from './metadata';

/*
 * The body of each /about section. Replace a <Draft> block with plain <Text> and <BulletList> when
 * the copy is final. No figure is typed in: each comes from lib/stats.ts (model.json and
 * lib/findings.ts) or is computed live from testset.json with <Live> (SPEC section 7).
 */

/** The volume the opening paragraph uses as its example. */
const EXAMPLE_DB = -10;

const { featureGroups: g } = stats;
const range = (r: { first: number; last: number }) =>
    r.last - r.first === 1 ? `#${r.first}, ${r.last}` : `#${r.first} – ${r.last}`;

/** The opening block under the page title (#why): why the app exists. No header of its own. */
export function Why() {
    return (
        <Draft>
            <Text>
                A genre label is an opinion, so genre classifiers often score highly while relying on a shortcut, not
                actual musical content. This concept comes from Bob Sturm&apos;s &ldquo;horse&rdquo; (Sturm 2014).
            </Text>
            <Text>
                I trained a classifer on {count(stats.trainExcerpts)} excerpts from the {stats.dataset} dataset, and it
                scored {pct1(stats.testAccuracy)} on the {count(stats.testExcerpts)} excerpts it had never seen before.
                However, turning down the volume just {formatDb(EXAMPLE_DB)} dropped the accuracy to{' '}
                <Live>{(sweep) => pct1(sweepAt(model, sweep, EXAMPLE_DB).accuracy)}</Live> while the music itself
                never changed.
            </Text>
        </Draft>
    );
}

export const SECTION_BODIES: Record<SectionId, () => ReactNode> = {
    'the-machine': () => (
        <Draft>
            <Text>How the machine turns an excerpt into a genre:</Text>
            <BulletList numbered>
                <BulletList.Item>
                    Each {stats.clipSeconds}-second {stats.dataset} clip is split into {word(stats.excerptsPerClip)}{' '}
                    {stats.excerptSeconds}-second excerpts. Each excerpt becomes {stats.featureCount} measurements.
                </BulletList.Item>
                <BulletList.Item>The machine has {stats.featureCount} weights for each genre.</BulletList.Item>
                <BulletList.Item>
                    Each genre&apos;s score is the sum of those weights times standardized measurements (plus an
                    intercept).
                </BulletList.Item>
                <BulletList.Item>
                    Softmax (sigmoid/logistic function) turns those scores into percentages. The highest percentage is
                    the machine&apos;s confidence.
                </BulletList.Item>
            </BulletList>
            <Text>What the {stats.featureCount} measurements are:</Text>
            <BulletList>
                <BulletList.Item>
                    {range(g.timbre)}: Timbre ({stats.mfccCount} MFCCs, each as an average and a spread).
                </BulletList.Item>
                <BulletList.Item>{range(g.brightness)}: Brightness and rolloff.</BulletList.Item>
                <BulletList.Item>{range(g.noisiness)}: Noisiness (zero-crossing rate).</BulletList.Item>
                <BulletList.Item>{range(g.loudness)}: Loudness (RMS).</BulletList.Item>
            </BulletList>
        </Draft>
    ),

    'volume-effect': () => (
        <Draft>
            <Text>
                The model found a shortcut to achieve higher accuracy (volume), and exploited it. However, the shortcut
                falls apart when the volume is adjusted:
            </Text>
            <BulletList>
                <BulletList.Item>
                    <Live>
                        {(sweep) =>
                            `${formatPercent(sweepAt(model, sweep, EXAMPLE_DB).changedShare)} of the model's answers change at ${formatDb(EXAMPLE_DB)}; ${formatPercent(sweepAt(model, sweep, stats.minGainDb).changedShare)} at ${formatDb(stats.minGainDb)}.`
                        }
                    </Live>
                </BulletList.Item>
                <BulletList.Item>
                    Most excerpts moved to{' '}
                    <Live>
                        {(sweep) => {
                            const at = (db: number) => sweepAt(model, sweep, db).topDestination?.genre;
                            const names = [...new Set([at(EXAMPLE_DB), at(stats.minGainDb)])]
                                .filter((genre) => genre !== undefined)
                                .map((genre) => model.genres[genre]);
                            return names.join(' or ');
                        }}
                    </Live>{' '}
                    when turned down.
                </BulletList.Item>
                <BulletList.Item>
                    Volume only alters {stats.volumeFeatureCount} of the {stats.featureCount} measurements; the rest are unaffected.
                </BulletList.Item>
                <BulletList.Item>
                    If the model was trained on {stats.volumeFree.featureCount} measurements (excluding the
                    volume-affected ones), accuracy drops to {pct1(stats.volumeFree.testAccuracy)} (down from{' '}
                    {pct1(stats.testAccuracy)}) while resisting volume changes.
                </BulletList.Item>
            </BulletList>
        </Draft>
    ),

    data: () => (
        <Draft>
            <Text>
                The {stats.dataset} dataset has some documented flaws, but I took some precautions to keep the
                experiment accurate:
            </Text>
            <BulletList>
                <BulletList.Item>The data was split into training and testing sets, and never overlap.</BulletList.Item>
                <BulletList.Item>
                    Clips were split into training/testing BEFORE being cut into {stats.excerptSeconds}-second
                    excerpts, meaning no song is on both sides.
                </BulletList.Item>
                <BulletList.Item>Everything is precomputed beforehand except some trivial volume math.</BulletList.Item>
            </BulletList>
            <Text>
                All audio on this site uses MP3s to compress file size, but the model and all measurements come from
                the original WAV audio. While compressing the audio, however, I found that:
            </Text>
            <BulletList>
                <BulletList.Item>
                    {/* 160 kbps is in SPEC section 4 but in no data file or lib/findings.ts entry. */}
                    To a human ear, the WAV sounds the same as the MP3 (in both {stats.mp3.bitrateKbps} kbps and 160
                    kbps).
                </BulletList.Item>
                <BulletList.Item>
                    Evaluating the testing data as MP3 files drops the model&apos;s accuracy to{' '}
                    {pct1(stats.mp3.testAccuracy)}, down from {pct1(stats.testAccuracy)} as WAV files.
                </BulletList.Item>
                <BulletList.Item>
                    This is another instance of a shortcut, since the model used details that weren&apos;t related to
                    human perception of genre.
                </BulletList.Item>
            </BulletList>
        </Draft>
    ),

    credits: () => (
        <Draft>
            <BulletList>
                <BulletList.Item>
                    {stats.dataset} dataset: G. Tzanetakis and P. Cook, &ldquo;Musical Genre Classification of Audio
                    Signals,&rdquo; IEEE Transactions on Speech and Audio Processing 10(5), 2002.
                </BulletList.Item>
                <BulletList.Item>
                    B. L. Sturm, &ldquo;A Simple Method to Determine if a Music Information Retrieval System is a
                    &lsquo;Horse&rsquo;,&rdquo; IEEE Transactions on Multimedia 16(6), 2014.
                </BulletList.Item>
                <BulletList.Item>librosa (feature extraction) and scikit-learn (model).</BulletList.Item>
                <BulletList.Item>Built with AI assistance (Claude Code).</BulletList.Item>
                <BulletList.Item>
                    Course: MUSIC 128, Professors Carmine-Emanuele Cella and Mary Ann Smart, UC Berkeley, Fall 2026.
                </BulletList.Item>
            </BulletList>
        </Draft>
    ),
};

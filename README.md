# Genre Breaker (MUSIC 128 Final Project)

## About

A genre label is an opinion, so genre classifiers can score highly while relying on a shortcut, not actual musical content. This concept comes from Bob Sturm's “horse” (Sturm 2014).

I trained a classifer on 2,397[^1] excerpts from the GTZAN dataset, and it scored 68.7% on the 600 excerpts it had never seen before. However, turning down the volume just −10.0 dB dropped the accuracy to 57.3% while the music itself never changed.

[^1]: One of the 1000 GTZAN clips was corrupt, so its 3 excerpts were skipped during training.

### How the machine works

How the machine turns an excerpt into a genre:

1. Each 30-second GTZAN clip is split into three 10-second excerpts. Each excerpt becomes 48 measurements.
2. The machine has 48 weights for each genre.
3. Each genre's score is the sum of those weights times standardized measurements (plus an intercept).
4. Softmax (sigmoid-like function) turns those scores into percentages. The highest percentage is the machine's answer.

What the 48 measurements are:

- #1 – 40: Timbre (20 MFCCs, each as an average and a spread).
- #41 – 44: Brightness and rolloff.
- #45, 46: Noisiness (zero-crossing rate).
- #47, 48: Loudness (RMS).

### Why volume breaks it

The model found a shortcut to achieve higher accuracy (volume), and exploited it. However, the shortcut falls apart when the volume is adjusted:

- 32% of the model's answers change at −10.0 dB; 51% at −20.0 dB.
- Most excerpts moved to reggae or jazz when turned down.
- Volume only alters 3 of the 48 measurements (overall level in MFCC 1's average and the two loudness measurements).
- If the model was trained on 45 measurements (excluding the volume-affected ones), accuracy drops to 64.7% (down from 68.7%) while resisting volume changes.

### Details about the data

The GTZAN dataset has some documented flaws, but I took some precautions to keep the experiment accurate:

- The data was split into training and testing sets, and never overlap.
- Clips were split into training/testing BEFORE being cut into 10-second excerpts, meaning no song is on both sides.
- Everything is precomputed beforehand except some trivial scoring and volume math.

All audio on this site uses MP3s to compress file size, but the model and all measurements come from the original WAV audio. While compressing the audio, however, I found that:

- To most human ears, the WAV sounds the same as the MP3 (in both 128 kbps and 160 kbps).
- Evaluating the testing data as MP3 files drops the model's accuracy to 59.8%, down from 68.7% as WAV files.
- This may be another instance of a shortcut, since the model used details that weren't related to human perception of genre. It could also be an unrelated side effect of the compression.

### Credits

- GTZAN dataset: G. Tzanetakis and P. Cook, “Musical Genre Classification of Audio Signals,” IEEE Transactions on Speech and Audio Processing 10(5), 2002.
- B. L. Sturm, “A Simple Method to Determine if a Music Information Retrieval System is a ‘Horse’,” IEEE Transactions on Multimedia 16(6), 2014.
- librosa (feature extraction) and scikit-learn (model).
- Built with AI assistance (Claude Code).
- Course: MUSIC 128, Professors Carmine-Emanuele Cella and Mary Ann Smart, UC Berkeley, Fall 2026.

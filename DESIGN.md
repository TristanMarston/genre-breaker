---
name: Genre Breaker
description: Guess the genre, then watch a classifier change its mind while the music stays the same.
colors:
  ink: "#111111"
  ink-2: "rgb(17 17 17 / 0.8)"
  rule: "rgb(17 17 17 / 0.35)"
  unlit: "#E9E9E4"
  genre-blues: "#8AB0FE"
  genre-classical: "#D4F0FE"
  genre-country: "#CA9971"
  genre-disco: "#FEE06B"
  genre-hiphop: "#FFBE8D"
  genre-jazz: "#70D6C3"
  genre-metal: "#B5BBC2"
  genre-pop: "#ED9ECB"
  genre-reggae: "#A7F695"
  genre-rock: "#F47B74"
typography:
  display:
    fontFamily: "Anybody, ui-sans-serif, sans-serif"
    fontSize: "clamp(3rem, 12vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 150"
  title:
    fontFamily: "Anybody, ui-sans-serif, sans-serif"
    fontSize: "clamp(2rem, 6vw, 3rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 125"
  heading:
    fontFamily: "Anybody, ui-sans-serif, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 110"
  control:
    fontFamily: "Atkinson Hyperlegible Next, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "Atkinson Hyperlegible Next, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Atkinson Hyperlegible Next, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    lineHeight: 1.4
  readout:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "1.125rem"
    fontWeight: 500
    lineHeight: 1.4
    fontFeature: "'tnum'"
    fontVariation: "'wdth' 87.5"
  mono:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4
    fontFeature: "'tnum'"
    fontVariation: "'wdth' 87.5"
rounded:
  bar-end: "7px"
  tile: "12px"
  pill: "999px"
spacing:
  gutter: "16px"
  gutter-wide: "40px"
  group: "8px"
  block: "24px"
  section: "72px"
  container: "1120px"
components:
  genre-toggle:
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "40px"
  genre-toggle-pressed:
    backgroundColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "40px"
  genre-tile:
    textColor: "{colors.ink}"
    rounded: "{rounded.tile}"
    padding: "12px"
  button-pressable:
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 32px"
    height: "56px"
  genre-strip-box:
    backgroundColor: "{colors.unlit}"
    textColor: "{colors.ink-2}"
    rounded: "8px"
    height: "36px"
  probability-bar:
    backgroundColor: "{colors.ink}"
    rounded: "{rounded.bar-end}"
    height: "14px"
---

# Design System: Genre Breaker

Source of truth for every value below: `app/globals.css` (Tailwind 4 theme). Fonts load in `app/layout.tsx`. The live showcase is `/design` (`design/Design.tsx`).

## Overview

**Creative North Star: "The room takes the colour"**

Genre Breaker is a live type specimen. The page itself is the one coloured thing: its whole ground takes the colour of the machine's top genre, so when the listener turns the volume and the machine changes its mind, the room changes colour around them. Everything placed on that ground is black ink: text, rules, probability bars, controls. Because no mark ever carries genre colour, every chart and every line of copy works on every ground.

Type does the expressive work. The genre is set huge in Anybody, a variable face whose width follows the machine's confidence: a sure machine sets the word wide, an unsure one narrow. Body copy is Atkinson Hyperlegible Next, chosen for reading, and every measurement (dB, %, clip ids) is set in Martian Mono. The playfulness is in the colour and the motion. Layout, copy and type stay disciplined, so it reads as coursework a professor can grade, not a quiz game.

Before the reveal there is no machine colour at all. Each quiz excerpt starts on `unlit`, a neutral warm grey, and takes a colour only when the listener picks a genre, so no machine opinion leaks before the listener has committed answers. The landing page shows no clip and no machine answer, so it may use genre colour as atmosphere.

**Key Characteristics:**
- One full-bleed genre ground per screen; ink for everything on it.
- Width as data: Anybody's `wdth` axis encodes the machine's confidence.
- Mono only for measurements, never as decoration.
- Flat surfaces. Depth comes from ink rules and borders; the one shadow is a solid ink offset under buttons, which they press into.
- One authored motion: the ground and the genre word ease together over 700ms.

## Colors

Ten pale, high-key genre grounds under a single black ink. The genre palette is a categorical set where each hue is a loose association (blues blue, reggae green, country brown, metal graphite).

### Primary
- **Ink** (#111111): All text, every rule, every data mark, every control border, focus rings, text selection. Utility: `text-ink`, `bg-ink`, `border-ink`.

### Neutral
- **Secondary Ink** (#111111 at 80%): Secondary text: ledes, captions, metadata. Ink with alpha so it tints toward whatever ground sits under it. Utility: `text-ink-2`.
- **Rule** (#111111 at 35%): Hairlines between rows, list separators. Utility: `border-rule`.
- **Unlit** (#E9E9E4): The ground before any machine answer exists: each quiz excerpt until the listener picks a genre, and `/` when the landing page is not using genre colour. Also the `body` default. Utility: `bg-unlit`.

### Genre grounds
Each passes at least 7:1 under ink. Keys match the genre names in `public/data/model.json`, which is the only source of genre order. Utility `bg-genre-<genre>`, or `var(--color-genre-<genre>)` when the genre comes from data.

- **Blues** (#8AB0FE) periwinkle blue · **Classical** (#D4F0FE) pale sky · **Country** (#CA9971) saddle tan · **Disco** (#FEE06B) gold · **Hiphop** (#FFBE8D) apricot
- **Jazz** (#70D6C3) teal · **Metal** (#B5BBC2) graphite · **Pop** (#ED9ECB) pink · **Reggae** (#A7F695) lime · **Rock** (#F47B74) red

### Named Rules
**The Room, Not the Marks Rule.** Genre colour fills grounds and small identity chips only. Bars, lines, text and borders are always ink. Never draw a data mark in a genre colour.

**The Genre Is a Word Rule.** A genre colour never appears without the genre's name in text beside it or on it. Several pairs (country/rock, classical/reggae) are close in lightness; the word is what tells them apart.

**The Unlit Rule.** No genre colour that could stand for a label or a machine answer appears before the reveal. During the quiz the only colour allowed is the listener's own pick: an excerpt starts unlit, takes the picked genre's colour, and fades back to unlit when the answer is locked. The landing page may also use genre colour, as atmosphere, because it shows no clip and no answer.

**The No-Grey Rule.** Secondary text is ink with alpha, never a separate grey.

Tailwind's default palette is cleared (`--color-*: initial`). Only the tokens above exist; there is no `bg-blue-500` to reach for.

## Typography

**Display Font:** Anybody (variable, `wdth` 50–150%), with ui-sans-serif
**Body Font:** Atkinson Hyperlegible Next, with ui-sans-serif, system-ui
**Label/Mono Font:** Martian Mono (variable width), with ui-monospace

**Character:** A wide, loud, variable grotesque for the one word that matters, a legibility-first sans for everything a grader has to read, and a narrowed mono for the numbers.

Each role is a Tailwind utility in `globals.css` that sets family, size, weight and width together. Use the role, not loose `font-*` + `text-*` combinations.

### Hierarchy
- **Display** (`type-display`; Anybody 800, width 150%, clamp(3rem, 12vw, 6rem), line-height 0.9, tracking -0.02em): The genre word and page titles. When it shows a machine answer, override `font-stretch` with `50 + confidence × 100`%.
- **Title** (`type-title`; Anybody 800, width 125%, clamp(2rem, 6vw, 3rem), line-height 1): Page questions and route titles that sit under the wordmark, such as "What genre is this?".
- **Heading** (`type-heading`; Anybody 700, width 110%, 1.5rem, line-height 1.15): Section headings.
- **Body** (`type-body`; Atkinson Hyperlegible Next 400, 1.0625rem, line-height 1.55): All prose. Max line length 62ch.
- **Control** (`text-control` with `font-bold`; Atkinson Hyperlegible Next 700, 0.9375rem): Labels on buttons and links.
- **Label** (`type-label`; Atkinson Hyperlegible Next 700, 0.8125rem): Table headers, column labels, the You · Label · Machine row. Sentence case, not uppercase.
- **Readout** (`type-readout`; Martian Mono 500, width 87.5%, tabular, 1.125rem): The live dB and confidence next to the genre word.
- **Mono** (`type-mono`; Martian Mono 500, width 87.5%, tabular, 0.8125rem): Percentages in bar rows, clip ids, token names.

### Named Rules
**The Width Is Data Rule.** Anybody's width only changes to encode confidence. Do not vary it for decoration; fixed roles keep their fixed width.

**The Measurement Rule.** Martian Mono is for numbers and identifiers only. Never for headings, labels or prose.

## Layout

Single column, content-first, max width 1120px (`max-w-280`) centred, with 16px gutters on phones and 40px from `md` (768px). Sections are separated by 72px (`mt-18`); a heading sits 20px above its content. Groups of controls use 8px gaps. Layouts must work at 350px wide.

From `lg` (1024px) the genre moment splits into the word (flexible) and a 20rem readout column aligned to the baseline, and paired reference blocks sit side by side. Below that everything stacks. Probability rows are a fixed grid: 7rem name, flexible track, 3.25rem percentage.

## Elevation & Depth

Flat, with one exception. Structure comes from ink: a 2px ink rule opens a major block (the genre moment, the probability list), 1px `rule` hairlines separate rows, and 1.5px ink borders outline controls and tiles. The only layering is the ground itself changing colour, plus the press shadow on buttons below.

### Named Rules
### Shadow Vocabulary
- **Press shadow, large** (`box-shadow: 4px 4px 0 #111111`; hover `5px 5px 0` with a 1px lift up-left): primary buttons such as Start.
- **Press shadow, small** (`box-shadow: 3px 3px 0 #111111`; hover `4px 4px 0`): secondary buttons such as Pause colors.
- On press the button moves 3px down-right and the shadow drops to none, so it lands where its shadow was. Transitions run 300ms on `ease-out-expo`; reduced motion switches instantly.

### Named Rules
**The Ink Not Shadow Rule.** If something needs separating, draw an ink line. The press shadow belongs to things you can press (buttons) and nothing else: never on cards, tiles, strips or text.

## Shapes

Geometry follows the material. Controls are pills (999px) with a 1.5px ink border. Genre tiles have 12px corners. Probability bars are square at the baseline and rounded at the data end (7px) so the value end reads as the end. Identity chips are 12px circles with a 1.5px ink ring.

## Components

### Pressable button
- **Shape:** pill (999px), 1.5px ink border, filled with the current ground (`bg-(--ground)`), ink text.
- **Edge:** the press shadow (Elevation & Depth): large on primary buttons, small on secondary ones.
- **Primary (Start):** full width of the content column, min height 56px, `type-heading` label with a drawn arrow that nudges right on hover.
- **Solid primary (Try Break it):** ink fill with the label in the page colour; on `/results` it matches Play again beside it in size (48px tall, 24px padding, `text-control` bold), so only the look differs; its press shadow is set off by a 1.5px ring of the page colour so fill and shadow read apart (`pressableSolid` in `components/ui.ts`). One per page at most.
- **Secondary (Pause colors):** min height 40px, 14px horizontal padding, 0.9375rem bold label with a drawn icon.

### Genre strip
- The ten genres from `model.json` as equal boxes, 36px tall, 8px corners, 6px gaps. 1 × 10 from 1024px, 2 × 5 from 480px, 5 × 2 below; never flex-wrap.
- **Resting:** `unlit` fill, `rule` border, `ink-2` name in `type-label`. **Lit:** the genre's own colour, 1.5px ink border, ink name.
- Decorative: hidden from screen readers, because the colour it reports is atmosphere.

### Landing frame (`/`)
- Title (`type-display`) and the numbered steps at the top; Start (with "Headphones recommended." in `type-label` at `ink-2` centred under it), the genre strip and the footer row (course line left; links and Pause colors right, above a 1px `rule`) pinned to the bottom.
- The ground steps through the genre colours every 2.5s; only Pause colors stops it. Reduced motion: still on `unlit`, nothing lit.
- One screen with no scroll from 1280 × 720 up. On phones the page scrolls, but the title, steps and Start sit on the first screen.
- Step numbers sit in 28px circles with a 1.5px ink ring, Anybody bold.

### Quiz frame (`/play`)
- Top: a plain "Genre Breaker" wordmark (Anybody 800, width 125%, not a link) with "3 of 10" in `type-label` at the right, then 10 equal progress segments (8px tall, full pills): answered solid ink, current outlined in ink, upcoming `rule`. Ink only; past picks never colour them.
- Below, in an 800px column: the `type-title` question, the player row, the genre answer buttons, then Lock in answer.
- No navigation, no footer, no clip id (ids contain the label).
- One screen with no scroll from 1280 × 720 up; on a 375 × 812 phone everything through Lock in fits without scrolling.

### Player row
- A 56px circular Play/Pause button (press shadow, small) and a time slider of the same 56px height: a full pill with a 1.5px ink border that fills with solid ink from the left as the excerpt plays. No thumb and no elapsed time; the excerpt's length ("10 sec", `type-mono` at `ink-2`) sits after it.
- Play and the slider are `select-none`, and both hide the focus ring when focus came from a click or tap (`pointerFocus` in `components/ui.ts`), so pressing Space after a click draws no ring; Tab still shows it.
- The slider is inert until the excerpt has been played once. Drag or click to move (the jump happens on release), arrow keys step 1 s, Home and End jump to the ends. `aria-valuetext` reads "4 of 10 seconds".

### Genre answer buttons
- The ten genres as equal pills in a grid: 2 rows × 5 from 640px, 5 rows × 2 below (five columns are too narrow for "classical" under about 620px). 56px tall from 640px, 48px below.
- Each holds a 12px genre chip with an ink ring, the name in `text-control` bold, and its key (1–9, 0) in `type-mono` at `ink-2`, shown only from 730px so names never truncate.
- Small press shadow at rest. Selected (`aria-pressed`): solid ink, name and key in the ground colour, pressed in (3px down-right, no shadow), and the page takes the genre's colour.
- Lock in answer below is the full-width primary button; disabled at 40% opacity with no shadow until a genre is picked.

### Results frame (`/results`)
- Top: the "Genre Breaker" wordmark (a link home, now the round is over) and a small Play again button at the right.
- In an 800px column: the `type-title` "How your answers compare" (never a score in the title), the agreement summary, "Excerpt by excerpt" (`type-heading`) with one card per excerpt in quiz order, then a closing row: one line of copy, the primary "Try Break it" (to `/break`) as a solid ink button, and a secondary Play again.
- Ground: unlit, and the machine's answer colour for an excerpt only while that excerpt is playing.

### Agreement summary
- Three sentences ("You agreed with the labels on **6 of 10**.", "You agreed with the machine on…", "The machine agreed with the labels on…"): "labels", never "dataset"; "of", never a slash.
- Each sits beside (from 768px) or above its own bar of 10 segments, 14px tall pills, 4px gaps: filled ink where the pair agreed, a `rule` outline where they did not. All three bars share one 10-column grid, so segment n is excerpt n in every bar and an excerpt reads straight down. The excerpt numbers sit once above the bars in `type-mono` and link to the cards.
- A 1.5px dashed ink rule separates the two "You…" rows from "The machine agreed with the labels…": the first two compare you, the last compares the machine with the labels.

### Machine note (thought bubble)
- A static aside under the agreement summary, where "the machine" first appears. A 16px-corner box with a 1.5px ink border on an ink-5% tint (reads as an aside on any ground, no shadow), and a tail of two circles (16px, then 10px) stepping up toward the sentences.
- Title in Anybody 700 at width 110%, 1.125rem; one `type-body` paragraph that answers the question in place; a "How it works ↗" link that opens `/about#the-machine` in a new tab and says so to screen readers.
- No motion and no close button: it is in view on first read and never covers content.

### Excerpt card
- 16px corners, 1.5px ink border, no shadow, three sections split by `rule` hairlines.
- Top: "#4" (Anybody 800, width 125%, 1.5rem) and the shared player at 40px.
- Middle: You / Label / Machine as three columns from 640px (headings in `type-label` at `ink-2`); below 640px each heading sits beside its answer. Each answer is a genre chip and the name in `text-control` bold; Machine adds ", 97% sure". Label is the reference: You and Machine carry a drawn check or cross with "Matches label" / "Differs from label" (never colour alone); Label carries "The dataset's answer".
- Bottom: a disclosure, "Show the machine's probabilities", folded by default, opening ten probability bar rows sorted high to low; and a "Break it" text link with an arrow to `/break/[clipId]`.

### Shared player
- `components/Player.tsx`, used by `/play` (56px) and `/results` (40px): the round Play/Pause button and the time slider at the same height, then the excerpt's length. Starting one stops any other.

### Break it picker (`/break`)
- Header: the wordmark (link home) and one text link: "Back to your results" with a finished round, "Take the quiz" without one (neither until stored state is read).
- `type-title` "Break it", a one-sentence intro (62ch), then the six excerpts as cards: 3 columns from 1024px, 2 from 640px, 1 below. One screen with no scroll from 1280 × 720.
- Each card is a link built as a genre tile: filled with the label's genre colour, 16px corners, 1.5px ink border, the small press shadow (it lifts on hover and presses on click). Inside: "Labeled" in `type-label` at `ink-2`, the label in Anybody 800 at clamp(2.25rem, 5vw, 3rem) with width 50% + the machine's confidence, "Machine: hiphop, 97% sure" in `type-body`, and a "Break it →" cue at the bottom right. Sorted by confidence, highest first.

### Break it bench (`/break/[clipId]`)
- Top: the wordmark (link home) with "Back to your results" (only when a finished round exists) and "All Break it excerpts" as text links.
- One screen from 1280 × 720, in a 1120px column: "Break it: labeled hiphop" (`type-heading`), the instruction (reserved for two lines on desktop so the flip message does not shift the bench), the shared player at 56px (looping), "The machine says" with the answer in `type-title` whose width is 50% + confidence, the probability bars, then the volume row.
- Below the screen: "Why it changed" and "All 600 held-out excerpts" side by side from 1024px, then "Other excerpts to break" as small pressable pills with the label's chip.
- Ground: the machine's current answer. At the flip the ground fades over 700ms and the instruction line swaps (with `animate-rise`) to the flip message; the answer word rises in on change.

### Probability bars (bench)
- Ink bars 18px tall in rows separated by `rule`, springing to each value (Motion spring, stiffness 260, damping 30). Order fixed at the 0 dB ranking; the top answer's row is bold.
- Tags: "Label" and, when the listener answered this excerpt, "You", as 11px bold pills with a 1px ring. Inside the bar (in the ground colour) when the bar is at least 22% wide, otherwise just past its end (in ink).

### Volume slider
- A classic track: an 8px `rule` rail that fills with ink from the left (quietest) up to a 28px round knob on the ground with the small press shadow; a 24px ink notch marks 0 dB, the original volume. Ink only ever fills from the left, so more ink means louder.
- The rail is inset by the knob's radius (16px each side), so at −20 dB or the top of the range the knob still sits fully on the rail. The whole 56px-tall row is the hit area.
- End values in `type-mono` under the rail ends; "0" under the notch only when it clears both ends. From 768px the current value (`type-readout`), Reset to 0 dB (disabled at 0) and Show me sit beside the slider; below 768px the slider takes its own line and they sit under it, with Reset shortened to "Reset" under 420px (the full name is still read aloud).
- Arrows 0.5 dB, Shift+arrow 5 dB, Home/End to the ends, R anywhere on the page resets. With no headroom the right end is 0 dB, there is no notch, and a `type-label` note says it can only go down.

### About page (`/about`) and prose components
- Header: the wordmark (link home), "Back to your results" (with a finished round) and "Break it". Unlit ground, a 720px reading column, the course line at the bottom above a `rule` hairline. No table of contents and no colour beyond genre chips where a genre is named.
- `type-title` "About", an opening block with no header (`#why`), then sections 64px apart. Every section header is an `<h2>` in `type-heading` with a fixed id; a jump (`/about#the-machine`) lands with 40px above the header. No hover "#" marks.
- `<Text>`: one body size only (`type-body`), 65ch max; links inside use the site's underline style.
- `<BulletList>`: 6px solid ink dots aligned to the first line, 8px between items, one level of nesting inside an item. `numbered` swaps the dots for the 28px ink-ringed circles in Anybody bold (the landing steps), for step-by-step content.
- `<Draft>`: placeholder content in `ink-2` italics, so outline text never passes for finished copy.

### Genre toggle (pill button)
- **Shape:** pill (999px), min height 40px, 14px horizontal padding, 1.5px ink border.
- **Content:** a 12px genre chip with an ink ring, then the genre name in 700 weight, 0.9375rem.
- **Hover:** ink at 8% fill. **Pressed** (`aria-pressed`): ink fill, text and chip ring take the current ground colour.
- **Motion:** colour transition 150ms on `ease-out-expo`.

### Genre tile
- **Corner Style:** 12px. **Background:** the genre ground. **Border:** 1.5px ink. **Internal Padding:** 12px.
- Genre name in Anybody 700 at width 110%, with metadata in `type-mono` pinned to the bottom.

### Probability bar row
- Ink bar on no track, 14px tall, width = probability (minimum 0.4% so zero still shows a sliver), square start and 7px rounded end.
- Always paired with the genre name and a chip on the left and the percentage in `type-mono` on the right. Rows separated by `rule` hairlines; the list opens with a 2px ink rule.

### Genre moment (signature)
- The machine's answer set in `type-display`, width driven by confidence. Beside it: clip id in `type-mono` at `ink-2`, one sentence of plain copy, and the dB and confidence in `type-readout`.
- When the answer changes, the page ground and the word's width transition together over 700ms on `ease-out-expo` (`cubic-bezier(0.16, 1, 0.3, 1)`). With reduced motion both switch instantly.

### Browser surfaces
- Text selection: ink background, current ground (or `unlit`) as text colour.
- Focus: 2px solid ink outline, 3px offset, on every ground.
- Links: underline offset 0.2em, 1px thickness.

## Do's and Don'ts

### Do:
- **Do** read genre order and genre names from `public/data/model.json`, and reach colours through `var(--color-genre-<genre>)`.
- **Do** keep one genre ground per screen, full bleed, and put everything on it in ink.
- **Do** write the genre's name wherever its colour appears.
- **Do** use the `type-*` role utilities for text.
- **Do** start every quiz excerpt on `unlit`; only the listener's own pick may colour `/play`.
- **Do** honour `prefers-reduced-motion` on every transition (`motion-reduce:transition-none`).

### Don't:
- **Don't** draw bars, lines, text or icons in a genre colour.
- **Don't** add shadows other than the press shadow on buttons, or gradients, glass or blur.
- **Don't** use purple-led palettes, Geist or Space Grotesk (owner bans).
- **Don't** use Martian Mono for anything that is not a number or identifier.
- **Don't** introduce greys for secondary text; use `ink-2`.
- **Don't** add kickers or eyebrow labels above headings.
- **Don't** build SaaS dashboard furniture (KPI tiles, sidebars, card grids) or bubbly kids'-quiz styling.

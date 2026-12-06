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
  heading:
    fontFamily: "Anybody, ui-sans-serif, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 110"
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

Before the reveal there is no machine colour at all. Home and the quiz sit on `unlit`, a neutral warm grey, so no machine opinion leaks before the listener has committed answers.

**Key Characteristics:**
- One full-bleed genre ground per screen; ink for everything on it.
- Width as data: Anybody's `wdth` axis encodes the machine's confidence.
- Mono only for measurements, never as decoration.
- Flat. Depth comes from ink rules and borders, not shadows.
- One authored motion: the ground and the genre word ease together over 700ms.

## Colors

Ten pale, high-key genre grounds under a single black ink. The genre palette is a categorical set where each hue is a loose association (blues blue, reggae green, country brown, metal graphite).

### Primary
- **Ink** (#111111): All text, every rule, every data mark, every control border, focus rings, text selection. Utility: `text-ink`, `bg-ink`, `border-ink`.

### Neutral
- **Secondary Ink** (#111111 at 80%): Secondary text: ledes, captions, metadata. Ink with alpha so it tints toward whatever ground sits under it. Utility: `text-ink-2`.
- **Rule** (#111111 at 35%): Hairlines between rows, list separators. Utility: `border-rule`.
- **Unlit** (#E9E9E4): The ground before any machine answer exists: `/` and `/play`. Also the `body` default. Utility: `bg-unlit`.

### Genre grounds
Each passes at least 7:1 under ink. Keys match the genre names in `public/data/model.json`, which is the only source of genre order. Utility `bg-genre-<genre>`, or `var(--color-genre-<genre>)` when the genre comes from data.

- **Blues** (#8AB0FE) periwinkle blue · **Classical** (#D4F0FE) pale sky · **Country** (#CA9971) saddle tan · **Disco** (#FEE06B) gold · **Hiphop** (#FFBE8D) apricot
- **Jazz** (#70D6C3) teal · **Metal** (#B5BBC2) graphite · **Pop** (#ED9ECB) pink · **Reggae** (#A7F695) lime · **Rock** (#F47B74) red

### Named Rules
**The Room, Not the Marks Rule.** Genre colour fills grounds and small identity chips only. Bars, lines, text and borders are always ink. Never draw a data mark in a genre colour.

**The Genre Is a Word Rule.** A genre colour never appears without the genre's name in text beside it or on it. Several pairs (country/rock, classical/reggae) are close in lightness; the word is what tells them apart.

**The Unlit Rule.** No genre colour appears before the reveal. The quiz is unlit.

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
- **Heading** (`type-heading`; Anybody 700, width 110%, 1.5rem, line-height 1.15): Section headings.
- **Body** (`type-body`; Atkinson Hyperlegible Next 400, 1.0625rem, line-height 1.55): All prose. Max line length 62ch.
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

Flat. No shadows anywhere. Structure comes from ink: a 2px ink rule opens a major block (the genre moment, the probability list), 1px `rule` hairlines separate rows, and 1.5px ink borders outline controls and tiles. The only layering is the ground itself changing colour.

### Named Rules
**The Ink Not Shadow Rule.** If something needs separating, draw an ink line. Do not add a shadow.

## Shapes

Geometry follows the material. Controls are pills (999px) with a 1.5px ink border. Genre tiles have 12px corners. Probability bars are square at the baseline and rounded at the data end (7px) so the value end reads as the end. Identity chips are 12px circles with a 1.5px ink ring.

## Components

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
- **Do** keep `unlit` until the listener has finished the quiz.
- **Do** honour `prefers-reduced-motion` on every transition (`motion-reduce:transition-none`).

### Don't:
- **Don't** draw bars, lines, text or icons in a genre colour.
- **Don't** add shadows, gradients, glass or blur.
- **Don't** use purple-led palettes, Geist or Space Grotesk (owner bans).
- **Don't** use Martian Mono for anything that is not a number or identifier.
- **Don't** introduce greys for secondary text; use `ink-2`.
- **Don't** add kickers or eyebrow labels above headings.
- **Don't** build SaaS dashboard furniture (KPI tiles, sidebars, card grids) or bubbly kids'-quiz styling.

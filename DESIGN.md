# DataPath Design System

Version 1.0 (2026-11-29, phase P3). The plan is in [docs/plans/03-design-and-animation.md](docs/plans/03-design-and-animation.md).
The tokens live in `src/app/globals.css` and motion in `src/styles/motion.ts`. Every component and
token is on show at `/design` (not indexed by search engines).

## Direction: "data observatory"

DataPath should feel like looking at instruments, not reading a brochure: deep ink surfaces, a faint
plot-grid dot lattice behind everything, hairline borders instead of heavy shadows, and one luminous
lime accent for actions and focus. Lime is chosen because it is rare in learning products (no default
purple), reads as a "signal" on dark ink, and sits far from every chart series hue, so a UI accent
never looks like data.

Each track has its own personality, expressed through an **identity accent** and a **motif**. The
accent is never used as a data series.

| Track          | Accent (dark / light)               | Motif                                    | Personality              |
| -------------- | ----------------------------------- | ---------------------------------------- | ------------------------ |
| Data Scientist | `#f2a65a` / `#9a4310` warm amber    | curves, scatter clouds, density contours | exploratory, statistical |
| Data Engineer  | `#38c6d9` / `#0b6674` cool cyan     | node graphs, flowing lanes, partitions   | structural, systems      |
| Foundations    | `#aab4c3` / `#47505e` neutral slate | axes, grids, coordinate frames           | the shared ground        |

## Color tokens

| Token                                         | Dark                                    | Light                 | Use                                                     |
| --------------------------------------------- | --------------------------------------- | --------------------- | ------------------------------------------------------- |
| `--surface-0`                                 | `#0b0e13`                               | `#f6f7f4`             | Page                                                    |
| `--surface-1`                                 | `#11151c`                               | `#fbfbf9`             | Cards, chart surface                                    |
| `--surface-2`                                 | `#171c25`                               | `#ffffff`             | Raised panels, popovers                                 |
| `--surface-3`                                 | `#1f2530`                               | `#eceee9`             | Hover, inputs, inline code                              |
| `--ink-primary`                               | `#e8edf4`                               | `#0e1116`             | Body text, headings                                     |
| `--ink-secondary`                             | `#aab4c3`                               | `#47505e`             | Supporting text, table headers                          |
| `--ink-muted`                                 | `#8a94a3`                               | `#5f6775`             | Captions, axis labels                                   |
| `--line-border`                               | white 9%                                | black 10%             | Hairline borders                                        |
| `--line-grid` / `--line-axis`                 | `#1b212b` / `#2c3440`                   | `#e6e7e1` / `#c3c2b7` | Chart gridlines and baselines                           |
| `--accent`                                    | `#b8f25c`                               | `#3f6212`             | Links, primary actions, focus                           |
| `--accent-ink`                                | `#0b0e13`                               | `#ffffff`             | Text on accent buttons                                  |
| `--good / --warning / --serious / --critical` | `#0ca30c / #fab219 / #ec835a / #d03b3b` | same                  | Status marks and borders, always with an icon and label |
| `--good-ink / --critical-ink`                 | `#35c935 / #f27777`                     | `#087008 / #ad2626`   | The same two statuses when they colour words (AA)       |

Theme resolution: `[data-theme]` on `<html>` wins; otherwise `prefers-color-scheme` applies. The toggle
cycles system → dark → light. An inline script applies the stored choice before first paint.

### Contrast (WCAG 2.x, computed 2026-11-29)

Every text token was checked against all four surfaces. All pass AA for body text (at least 4.5:1).

| Token                  | Dark, lowest             | Light, lowest         |
| ---------------------- | ------------------------ | --------------------- |
| ink-primary            | 13.07                    | 16.19                 |
| ink-secondary          | 7.34                     | 6.97                  |
| ink-muted              | 5.01                     | 4.88                  |
| accent                 | 11.64                    | 6.06                  |
| track DS               | 7.60                     | 5.64                  |
| track DE               | 7.50                     | 5.68                  |
| Button label on accent | 14.63 (dark ink on lime) | 7.08 (white on green) |

## Chart palette (dataviz method)

DataPath adopts the dataviz skill's validated reference palette unchanged. Categorical slots are
assigned **in fixed order, never cycled**. Color follows the entity, not its rank. There is never a
dual axis. Text in charts uses ink tokens, never series colors.

| Slot      | Dark      | Light     |
| --------- | --------- | --------- |
| 1 blue    | `#3987e5` | `#2a78d6` |
| 2 orange  | `#d95926` | `#eb6834` |
| 3 aqua    | `#199e70` | `#1baf7a` |
| 4 yellow  | `#c98500` | `#eda100` |
| 5 magenta | `#d55181` | `#e87ba4` |
| 6 green   | `#0ca30c` | `#008300` |
| 7 violet  | `#9085e9` | `#6250d6` |
| 8 red     | `#e66767` | `#e34948` |

- Sequential: one blue ramp, light to dark. Diverging: blue ↔ red with a gray midpoint (`#383835` dark, `#f0efec` light).
- Scatter, bubble and small-multiple charts use at most the **first three slots** (the all-pairs limit). Beyond that, fold into "Other" or use facets.

### Validator results (`dataviz/scripts/validate_palette.js`, run 2026-11-29 against our surfaces)

| Run                                               | Result                                                                                                                                                                              |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 8 slots, dark, surface `#11151c`, adjacent pairs  | **All pass.** Worst CVD ΔE 8.4 (protan, yellow↔aqua); normal-vision floor 19.3; all ≥ 3:1 contrast                                                                                  |
| 8 slots, light, surface `#fbfbf9`, adjacent pairs | **All pass**, with a contrast WARN on aqua (2.72), yellow (2.09) and magenta (2.60). Relief rule: charts using those slots in light mode ship visible direct labels or a table view |
| First 3 slots, dark, all pairs                    | **All pass.** Worst CVD ΔE 9.4; normal-vision 20.9                                                                                                                                  |
| Track accents as a categorical set                | FAIL (too light, too close together). This is expected, and it is why track accents are restricted to UI identity and never encode data                                             |

## Typography

| Role                   | Face                | Weights | Notes                                                         |
| ---------------------- | ------------------- | ------- | ------------------------------------------------------------- |
| Display (h1–h3, brand) | Bricolage Grotesque | 500–700 | Distinctive, slightly technical; tight tracking (−0.01em)     |
| Body and UI            | IBM Plex Sans       | 400–600 | Readable at small sizes, engineered feel; also used in charts |
| Mono, notation         | IBM Plex Mono       | 400–500 | Inline notation and ids; `tabular-nums` on aligned columns    |

All three are self-hosted through `next/font` with `display: swap`. Lesson text measure is about 68ch.
Fluid h1: `clamp(1.9rem, 1.4rem + 2vw, 2.8rem)`.

## Space, radius, elevation, icons

- Spacing on a 4 px base (Tailwind's scale). Section rhythm: 36 px between h2 sections.
- Radius: `sm 6 px` (badges, inputs), `md 10 px` (cards), `lg 16 px` (hero panels).
- Elevation in dark mode is shown by **surface steps and hairline borders**, not drop shadows. Light mode may add one soft shadow on popovers only.
- Icons: lucide, 1.5 px stroke, sizes 16/20/24, always `aria-hidden` beside a text label, or labelled when standalone.

## Motion

| Token        | Value                      | Use                           |
| ------------ | -------------------------- | ----------------------------- |
| `instant`    | 80 ms                      | Press feedback                |
| `fast`       | 160 ms                     | Hover, small state changes    |
| `base`       | 240 ms                     | Enter and exit of UI elements |
| `slow`       | 400 ms                     | Panels, results reveal        |
| `scene`      | 700 ms                     | Animation frame transitions   |
| `standard`   | cubic-bezier(0.2, 0, 0, 1) | Default                       |
| `emphasized` | cubic-bezier(0.3, 0, 0, 1) | Celebrations, hero            |
| `exit`       | cubic-bezier(0.4, 0, 1, 1) | Leaving elements              |
| `snappy`     | spring 500 / 35            | Toggles, chips                |
| `gentle`     | spring 200 / 26            | Cards, nodes                  |
| stagger      | 40 ms                      | Lists, staggered reveals      |

Rules: animate only `transform` and `opacity`. Lazy-load animation engines. Under
`prefers-reduced-motion` every duration collapses to 0 (`motionFor(true)`), CSS animations are
neutralized globally, and every concept animation renders its static storyboard fallback.

### Ordinal ramp (activity heatmap, loss contours)

| Theme | `--seq-0` to `--seq-4`                            |
| ----- | ------------------------------------------------- |
| Dark  | `#1f2530` `#184f95` `#256abf` `#3987e5` `#86b6ef` |
| Light | `#eceee9` `#86b6ef` `#5598e7` `#2a78d6` `#184f95` |

Both pass the validator's ordinal checks (2026-11-29). The zero step sits close to the surface on
purpose, so "closest to the background" always means "lowest" in both themes.

## Components

| Group    | Components                                                                                               |
| -------- | -------------------------------------------------------------------------------------------------------- |
| Actions  | Button (primary, secondary, ghost, track accents), theme toggle, command palette (Ctrl/⌘ K), copy button |
| Surfaces | Card, tabs, dialog, tooltip, popover, page header, callout, comparison table, model comparison           |
| Progress | ProgressRing, level meters, level badge, streak flame, skill-tree node, level-up celebration             |
| Feedback | Toast, skeleton, empty state                                                                             |
| Reading  | Table of contents (sticky and collapsible), reading progress bar, formula block with symbol legend       |
| Data     | Activity heatmap, weak-topic radar and bars, score-by-topic bars with a table view                       |
| Practice | Mode cards, option rows, ordering list, verdict banner, correction list, timer, results, shortcuts help  |
| Cases    | Split scenario and workspace, step cards, hints, self-assessment, debrief, exhibit line chart            |
| Motion   | CountUp, Reveal (staggered), Lift (hover physics)                                                        |

The brief asked for code blocks with run buttons. They were dropped under the concepts-only scope
(2026-11-29): code blocks are for notation only and have a copy button.

A box that can scroll sideways (formula, wide table) gets `data-scroll-label`. `FocusableOverflow`
makes it a named, focusable region only while it actually overflows.

## Pages

| Page      | What it does                                                                                             |
| --------- | -------------------------------------------------------------------------------------------------------- |
| Landing   | Cursor-reactive hero (records flow into a live least-squares fit), static poster under reduced motion    |
| Tracks    | Skill tree by level and area with locked, available, in-progress and completed states, plus a list view  |
| Module    | Reading layout, table of contents, reading progress, inline animations, module quiz, next module         |
| Dashboard | Readiness per track, streak, coverage by level, continue, up next, 26-week activity heatmap, weak topics |
| Practice  | Six session modes, corrections for every option, results with topic breakdown, share card                |
| Cases     | Locked steps, hints, auto and self grading, saved work, debrief; scenario and work switch on phones      |
| Bank      | Eight filters kept in the URL, 20 questions at a time, corrections on request                            |

## Animations

Sixty-six scenes are built on nine engines (`plot2d`, `linalg`, `graph`, `bars`, `flow`, `table`,
`landscape`, `distribution`, `grid`). Curve and cluster scenes reuse `plot2d`
(`plot2d/cluster-points.tsx` draws a number in each marker); the two timeline scenes of batch 2 draw
their own SVG. `timeline` and `cluster` are not built as separate engines.

- `distribution` draws histograms, probability masses, shaded areas, reference lines and dot plots
  inside a `Plot2D`. Highlighted bars are outlined as well as recolored.
- `grid` draws populations of equally likely cells. Every kind has its own shape and color, and the
  legend repeats both with a count.
- `linalg/plane.tsx` is the 2-D view: square axes, vectors, mapped grid lines and curves.

Tick labels use as many decimals as the tick values need. When the ends of an axis are not round
values, pass `xTicks` or `yTicks`; an empty `yTicks` hides a scale that carries no meaning, such as
the stacking height in a dot plot. Choose chart maxima with `niceMax`.
Scenes size themselves by container width. Wide diagrams scroll inside a labelled canvas on phones
instead of shrinking their text.

## Accessibility

- axe (WCAG 2.0 to 2.2, A and AA) reports no serious or critical violation on 18 pages and during quiz sessions, in both themes,
  on desktop and phone viewports (`tests/e2e/accessibility.spec.ts`, `practice.spec.ts`). KaTeX markup is excluded; it
  ships its own MathML.
- No published page scrolls sideways down to 320 px.
- Every scene has labelled controls and a step-through storyboard; draggable points also move with the
  arrow keys.
- Not done: a manual screen-reader pass. The automated checks cannot judge how well a page reads aloud.

## Performance

Lighthouse 13.6.0, mobile preset, local production build, 2026-11-29. Local runs vary by several
points between attempts.

| Page                    | Performance | Accessibility | Best practices | SEO | LCP   | CLS |
| ----------------------- | ----------- | ------------- | -------------- | --- | ----- | --- |
| `/`                     | 100         | 100           | 100            | 100 | 0.8 s | 0   |
| Data Scientist track    | 99          | 100           | 100            | 100 | 0.9 s | 0   |
| Linear Regression       | 94          | 100           | 100            | 100 | 1.4 s | 0   |
| Gradient Boosting       | 99          | 100           | 100            | 100 | 1.3 s | 0   |
| Case study              | 100         | 100           | 100            | 100 | 1.1 s | 0   |
| Dashboard (noindex)     | 99          | 100           | 100            | 63  | 0.8 s | 0   |
| `/design` (noindex)     | 100         | 100           | 100            | 63  | 1.0 s | 0   |
| Practice questions      | 100         | 100           | 100            | 100 | 1.1 s | 0   |
| Shared result (noindex) | 93          | 100           | 100            | 66  | 3.2 s | 0   |
| Question bank (reading) | 72          | 100           | 100            | 100 | 1.4 s | 0   |

The SEO scores of 63 and 66 are the intended `noindex`. The reading-only question bank renders every
question on one page (about 7,300 elements) and is under the 90 target.

**Over budget:** pages transfer about 280 to 310 KB of compressed JavaScript, against the 120 KB budget
in ARCHITECTURE.md §12. Lighthouse stays above 90, but the budget is not met.

Frame rate was not measured. Animations are built to move only `transform` and `opacity` where the
mark allows it, and engines are lazy-loaded.

## Visual QA

`node scripts/screenshots.mjs <out-dir>` captures seven pages at 375, 768 and 1440 px in both themes,
builds one contact sheet per page, and reports console errors and horizontal overflow.

## Status

| Phase                                    | State                                                |
| ---------------------------------------- | ---------------------------------------------------- |
| P3-A tokens, fonts, motion, theme toggle | Done                                                 |
| P3-B components and `/design` showcase   | Done                                                 |
| P3-C animation runtime and engines       | 9 engines done; 2 move to the content batches        |
| P3-D scenes for authored modules         | Done (93), plus 3 concept previews                   |
| P3-E key pages, P3-F charts              | Done                                                 |
| P3-G QA                                  | Done, with the open items above (JS budget, SR pass) |

# Plan: Design system, pages and animations (Prompt 3)

Inputs: ARCHITECTURE.md, CLAUDE.md, CONTENT_SPEC.md, `content/animation-engines.json`,
[generated/animation-catalog.md](generated/animation-catalog.md). Do not change the data model or content
schema in this phase (the one exception: setting animation `status` to `built`).

## Direction: "data observatory"

- **Dark-first**: deep ink backgrounds with a faint plot grid, as if looking at instruments. The light mode is a separate, deliberately selected palette, not an inversion.
- **One luminous accent** for UI actions. Each track also gets a personality accent:
  - **Data Scientist**: exploratory and statistical. Its motifs are curves, scatter clouds and density contours, in a warm accent.
  - **Data Engineer**: structural. Its motifs are node graphs, flowing lanes and partitions, in a cool accent.
  - **Foundations**: neutral, with axes and grids.
- **Avoid**: default purple gradients, generic card grids, glassmorphism stacks, stock illustration.
- **Typography (to confirm with screenshots in P3-A)**: Bricolage Grotesque for display (distinctive, slightly technical), IBM Plex Sans for body, IBM Plex Mono for mono and numbers. All are self-hosted through `next/font/google`. Charts use the body sans with tabular numerals only on aligned columns (dataviz rule).

## Phase P3-A: tokens, fonts, motion tokens

Files: `DESIGN.md`, `src/app/globals.css` (Tailwind 4 `@theme` + CSS variables), `src/styles/motion.ts`, `src/app/fonts.ts`.

1. Semantic color tokens: `--surface-{0,1,2,3}`, `--ink-{primary,secondary,muted}`, `--line-{grid,axis,border}`, `--accent`, `--accent-ink`, `--ds`, `--de`, `--fnd`, `--focus`, and status `--good/--warning/--serious/--critical`. Light and dark values for each, plus a `data-theme` override as in the dataviz palette file.
2. **Chart palette**: adopt the dataviz reference palette (8 categorical slots in its fixed order, blue sequential ramp, blue↔red diverging with a gray midpoint, the fixed status palette). Re-validate against _our_ surfaces:
   `node <dataviz>/scripts/validate_palette.js "<slots>" --mode dark --surface <our-dark-surface>` and the same for light. Record the results in DESIGN.md. Track accents must not equal a categorical slot used in the same chart.
3. Contrast: every text/surface pair is at least 4.5:1, and large text and UI parts at least 3:1, in both themes. A small script, `scripts/check-contrast.mjs`, checks token pairs in CI.
4. Spacing (4 px base), radius (`sm 6 / md 10 / lg 16`), elevation (luminous borders and surface steps rather than heavy shadows in dark mode), and an iconography rule: lucide, 1.5 px stroke, 16/20/24.
5. **Motion tokens** (`src/styles/motion.ts`):
   - durations: `instant 80 ms, fast 160, base 240, slow 400, scene 700`
   - easings: `standard [0.2,0,0,1]`, `emphasized [0.3,0,0,1]`, `exit [0.4,0,1,1]`
   - springs: `snappy {stiffness 500, damping 35}`, `gentle {200, 26}`
   - stagger 40 ms
   - `useReducedMotion()` wrapper, under which every token collapses to 0 ms or a cross-fade.
6. Theme toggle (system, dark, light), persisted in localStorage with try/catch. Set before paint with a tiny inline script to avoid a flash.

Done when: DESIGN.md has the token tables, rationale, validator output and contrast results, and the `/design` page shows the tokens.

## Phase P3-B: components and the `/design` showcase

Libraries (pin exact versions at install): `motion`, `cmdk` (command palette), `sonner` (toasts), Radix primitives via shadcn (`tooltip`, `tabs`, `dialog`, `dropdown-menu`, `popover`), and `d3-scale`/`d3-shape`/`d3-array` (sub-packages only).

Components (`src/components/ui` and `src/components/data`):

| Component                                    | Notes                                                                                |
| -------------------------------------------- | ------------------------------------------------------------------------------------ |
| Button, IconButton, Link button              | variants primary, secondary, ghost, track-accent; sizes sm/md/lg; loading state      |
| Card, Surface                                | data-native: hairline border, optional grid texture, no stock shadows                |
| Tabs, Tooltip, Dialog, Popover, DropdownMenu | Radix-based and fully keyboard operable                                              |
| Command palette (⌘K / Ctrl+K)                | searches the Orama index; jumps to modules, models and definitions                   |
| ProgressRing                                 | SVG, animated stroke via transform; announces a % label                              |
| LevelBadge (L0–L4)                           | shape and number, not color alone                                                    |
| StreakFlame                                  | motion on increment; static under reduced motion                                     |
| SkillNode                                    | locked, available, in progress and completed states, with an icon and label for each |
| Callout                                      | note, tip, warning, definition                                                       |
| Formula block                                | KaTeX with a symbol legend, copy-LaTeX button                                        |
| Comparison table                             | sticky first column, scrollable on mobile, row hover                                 |
| ModelCard / ModelCompare                     | rating bars (1–5) with numbers, never color-only; N-way compare sheet                |
| Toast, Skeleton, EmptyState                  | skeleton-to-content cross-fade                                                       |
| CodeBlock                                    | kept for inline notation only; no run buttons (scope)                                |

Done when: `/design` renders every component in both themes with keyboard focus visible.

## Phase P3-C: animation runtime and 12 engines

Folder layout:

```
src/animations/
  runtime/            # Scene shell, controls, play/step/reset, reduced-motion switch, a11y description
  engines/<engine>/   # one folder per engine (plot2d, curve, distribution, landscape, linalg, graph,
                      #   flow, table, timeline, grid, cluster, bars)
  scenes/<id>.tsx     # one small file per animation id: data + config on top of an engine
  registry.ts         # id -> () => import("./scenes/<id>")   (generated by scripts/build-animation-registry.mjs)
```

Contracts:

```ts
// runtime
interface SceneProps {
  spec: AnimationSpec;
  reducedMotion: boolean;
}
type SceneModule = { default: React.ComponentType<SceneProps> };
// every scene renders inside <SceneShell spec>: title, "teaches" line, controls row,
// a canvas with aria-describedby -> a text description generated from spec.frames,
// a step-through mode (Prev/Next frame), and the static fallback when reduced motion is on.
```

Rules:

- SVG first; canvas only for more than about 2,000 animated marks (the distribution engine's sampling). No WebGL or three.js. 3-D views (`projection-geometry`, `kernel-lift`, `bivariate-normal`) use an SVG pseudo-3-D projection with a draggable orbit.
- Animate `transform` and `opacity` only. Simulations run in `requestAnimationFrame` with a fixed timestep and pause when off-screen (IntersectionObserver).
- Each engine is its own dynamic chunk, so a module page loads only the engines its scenes use. Budget: 35 KB gzip per engine and 8 KB per scene.
- Every control is a labelled native input or Radix primitive. Keyboard: Space plays or pauses, arrow keys step frames, R resets.
- Charts inside scenes follow the dataviz skill: thin marks, 2 px lines, recessive axes, legend for two or more series, no dual axes, hover tooltips on marks, text in ink tokens.
- `AnimationPlaceholder` stays as the fallback for ids not yet built, so content never blocks on animation work.

Engine build order (by number of scenes and the authored modules that need them first):

1. `plot2d` (38 scenes; batch 1 needs 9)
2. `curve` (25)
3. `distribution` (23)
4. `graph` (28)
5. `flow` (32)
6. `table` (23)
7. `timeline` (19)
8. `grid` (20)
9. `cluster` (17)
10. `linalg` (8)
11. `landscape` (6)
12. `bars` (4)

Done when: all 12 engines exist with one demo scene each in `/design#animations`, and a unit test per engine covers its pure geometry and simulation helpers.

## Phase P3-D: scenes for authored modules

Build the 15 scenes whose storyboards already exist (batch 1):

| Engine | Scenes                                                                                                                                                        |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| plot2d | least-squares-residuals, knn-vote, sigmoid-boundary, svm-margin, tree-splits, tree-depth-overfit, bagging-vote, boosting-residuals, decision-boundary-gallery |
| linalg | projection-geometry, kernel-lift, curse-of-dimensionality                                                                                                     |
| curve  | shrinkage-steps                                                                                                                                               |
| graph  | model-decision-tree                                                                                                                                           |
| bars   | naive-bayes-evidence                                                                                                                                          |

Each scene follows its storyboard (`module.json > animations`): the controls, the frames, the takeaway and the reduced-motion version. Set `status: "built"` in the generated registry. From batch 2 onward, each content batch ships its own scenes (see 05-content-scale.md).

## Phase P3-E: key pages

| Page                                 | Must have                                                                                                                                                                                                                                                                                                                                    |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Landing `/`                          | Hero with a cursor-reactive data visual: a small pipeline of particles feeding a live scatter, which settles into a regression line. Two track panels side by side, each with its own motif. "How it works" (4 steps), content stats, CTA. A static poster frame when reduced motion is on; the hero visual is lazy and not the LCP element. |
| Track `/tracks/*`, `/foundations`    | Interactive skill tree by level (L0 to L4) and area, drawn from the prerequisite graph. Nodes are locked or available from user progress, completed nodes show a ring, and progress animates in on scroll. A keyboard-navigable list view is always available.                                                                               |
| Module `/[track]/[level]/[module]`   | Reading layout: sticky table of contents (desktop) and a collapsible one (mobile), a reading progress bar, the lesson column at about 68ch, inline scenes, a definitions sidebar with jump links, formula blocks, comparison tables, a worked-example reveal, a "next module" footer.                                                        |
| Dashboard                            | Readiness % per track (ProgressRing), streak, a weak-topic radar (chosen deliberately; with fewer than 5 tags it becomes a bar list), an activity heatmap (blue sequential ramp), and "continue where you left off". All charts follow the dataviz procedure.                                                                                |
| Practice hub, search, roadmap, about | Restyled with components; search uses the command-palette UI                                                                                                                                                                                                                                                                                 |

## Phase P3-F: charts

Every chart (dashboard, results screen, rating bars, scenes) follows the dataviz procedure: form first, then color by job, then **run the validator**, then mark specs, a hover layer, and an accessibility pass with a table view. The dark theme is selected, not flipped. Check each chart against `anti-patterns.md`.

## Phase P3-G: QA loop

1. Start a production build and open it in the built-in browser. Screenshot `/`, a track page, a module page with scenes, `/practice/mcq`, `/dashboard` and `/design` at 375×812, 768×1024 and 1440×900, in both themes (36 screenshots).
2. Critique honestly against this plan's direction and quality bars, fix, and repeat until there are no weak spots.
3. Lighthouse (mobile) on `/` and a module page: target 90+ in all four categories. Check the axe accessibility report, keyboard-only navigation, and reduced motion.
4. Playwright: add visual checks for theme toggle, command palette, a scene's step-through, and the reduced-motion fallback.

## Open questions to settle in P3-A (decide, then document; no owner input needed)

- Final font trio after screenshot comparison (fallback: Space Grotesk, Inter, JetBrains Mono).
- Exact track accent hues once validated against the chart palette and both surfaces.

## Deliverables checklist

- [x] DESIGN.md (tokens, rationale, validator results, motion tokens, component rules)
- [x] Tokens in `globals.css`; theme toggle without a flash of the wrong theme
- [x] `/design` showcase
- [ ] Animation runtime, 12 engines, generated registry (runtime, registry and 9 engines done)
- [x] 15 batch-1 scenes built and marked `built` (plus 5 concept previews)
- [x] Restyled key pages
- [x] Screenshots reviewed (7 pages, 3 sizes, 2 themes); Lighthouse and accessibility results recorded in DESIGN.md
- [x] Summary of what to review, committed in logical steps

## Open items

1. `timeline` and `cluster` engines. Each is built with the first content batch that needs it
   (05-content-scale.md); `distribution` and `grid` arrived with batch 3. `curve` scenes reuse
   `plot2d`.
2. JavaScript per page is about 280 to 310 KB compressed, over the 120 KB budget.
3. Resolved in P4-A: the practice page now scores 100; the reading-only bank is tracked in plan 04.
4. No manual screen-reader pass and no frame-rate measurement yet.
5. `scripts/check-contrast.mjs` was not written; the axe tests check contrast in both themes instead.
6. Resolved in P4-A: quiz completion, mastery in readiness and the weak-topic chart are live.
   only, and the weak-topic chart shows an empty state.

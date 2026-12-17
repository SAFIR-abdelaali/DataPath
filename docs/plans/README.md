# DataPath Implementation Plan

Version 1.0 (2026-11-29). This is the master plan for everything after the architecture phase. Each
phase has its own plan file with tasks, file paths and acceptance criteria. The two appendices in
`generated/` are produced from the curriculum (`npm run plans:build`), so they never drift.

| File                             | What it covers                                                               |
| -------------------------------- | ---------------------------------------------------------------------------- |
| `03-design-and-animation.md`     | Prompt 3: design system, components, pages, motion, the 12 animation engines |
| `04-practice-engine.md`          | Prompt 4: MCQ engine, scoring, SRS, case-study engine, question bank         |
| `05-content-scale.md`            | Prompt 5: authoring all modules in 10 batches, with review passes            |
| `06-launch.md`                   | SEO, audits, error reporting, open-source go-live checklist                  |
| `07-completion-plan.md`          | Audit after batch 3 and the phased plan for everything still missing         |
| `generated/content-batches.md`   | Every module by batch, with prerequisites and animations                     |
| `generated/animation-catalog.md` | Every animation by engine                                                    |

## Where we are

| Phase                                                                    | Status                              |
| ------------------------------------------------------------------------ | ----------------------------------- |
| P1 Content strategy, schema, curriculum, validator                       | Done                                |
| P1b Content batch 1 (9 classical ML modules, 30 model profiles, 2 cases) | Done                                |
| P2 Architecture, scaffold, loader, DB schema, progress API, CI           | Done                                |
| P3 Design system and animations                                          | Done, with open items (see plan 03) |
| P4 Practice engine                                                       | Built; DE content and checks open   |
| P5 Content batches 2–10                                                  | Batches 2–10 drafted                |
| P6 Launch                                                                | Planned                             |

## Sequencing and dependencies

```mermaid
flowchart LR
  P3A[P3-A tokens, fonts, motion] --> P3B[P3-B components + /design]
  P3A --> P3C[P3-C animation runtime + 12 engines]
  P3B --> P3E[P3-E key pages]
  P3C --> P3D[P3-D scenes for authored modules]
  P3E --> P3G[P3-G QA: screenshots, Lighthouse, a11y]
  P3D --> P3G
  P3G --> P4A[P4-A MCQ engine]
  P4A --> GATE{{Owner reviews MCQ flow screenshots}}
  GATE --> P4B[P4-B case engine]
  P4B --> P4C[P4-C bank browser, persistence, tests]
  P3C --> P5[P5 batches 2..10: content + scenes]
  P4C --> P6[P6 launch]
  P5 --> P6
```

Rules:

1. **P3-A to P3-C come first.** Every later phase uses the tokens, components and engine API.
2. **Content batches are data.** They can start as soon as the engine API (P3-C) is frozen, because each batch ships its own animation scenes on top of existing engines. Batch 2 may run alongside P4.
3. **Data engineer practice content in P4** (25 MCQs and 2 cases for the DE track) depends on batch 8 (DE pipelines and modeling). P4 ships its data scientist content first and its DE content once batch 8 lands. That is a deliberate change from Prompt 4's "per track" wording.
4. **Schema changes are rare and explicit.** A change to `content/schema.ts` updates CONTENT_SPEC.md, the validator and all content in one commit.

## Definition of done (every phase)

- `npm run typecheck && npm run lint && npm test && npm run build && npm run test:e2e` all pass.
- `npm run validate:content` passes with no new warnings except planned profiles.
- `CONTENT_STATUS.md` and these plan files are updated, and `npm run plans:build` has been re-run.
- Work is committed in logical steps with `area(scope): summary` messages.
- Anything not done or not verified is listed in the phase's "Open items".

## Quality bars (apply everywhere)

| Area          | Bar                                                                                                                   |
| ------------- | --------------------------------------------------------------------------------------------------------------------- |
| Performance   | Lighthouse 90+ on mobile; LCP under 2 s; CLS under 0.05; module page JS under 120 KB gzip before animations           |
| Motion        | Animate transform and opacity only; 60 fps; lazy-load each engine; every animation has a reduced-motion version       |
| Accessibility | WCAG 2.2 AA contrast in both themes; full keyboard operation; visible focus; labelled controls; no color-only signals |
| Content       | Original; 2+ sources per claim; versions pinned; difficulty spread across 3+ levels per module                        |
| Code          | Strict TypeScript, no `any`; pure logic in `src/lib` with unit tests; server actions validate with Zod                |

## Decision log

| Date       | Decision                                                                                                                                              | Why                                                               |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| 2026-11-29 | Concepts only: no coding exercises, no code execution, no behavioral content                                                                          | Owner direction                                                   |
| 2026-11-29 | Deep dive on DS models and statistics first                                                                                                           | Owner direction                                                   |
| 2026-11-29 | Supabase for optional accounts (superseded 2026-11-30)                                                                                                | One vendor, native RLS                                            |
| 2026-11-29 | MCQ types: single, multi, ordering; case steps: written, choice, numeric, design                                                                      | Follows the concepts-only scope                                   |
| 2026-11-29 | 243 animations built from 12 reusable engines                                                                                                         | Turns 243 bespoke builds into 12 engines plus small scene configs |
| 2026-11-29 | Content authored in 10 batches, DS models and stats first                                                                                             | Owner priority; prerequisite order inside each batch              |
| 2026-11-30 | Open source and free, no login, no server-side user data; Supabase removed                                                                            | Owner direction: one structured place for the knowledge           |
| 2026-12-17 | No progress tracking: dashboard, completion, mastery, spaced review, points and progress bars removed. Older plan text that describes them is history | Owner direction                                                   |
| 2026-12-17 | Content is one chained path of chapters, not level tiers; lesson URLs drop the level                                                                  | Owner direction                                                   |

## Risk register

| Risk                               | Impact              | Mitigation                                                                                             |
| ---------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------ |
| Animation scope (243) balloons     | P3 and P5 slip      | Engines first; scenes are configuration; storyboard-only fallback stays valid until a scene ships      |
| Content accuracy at scale          | Credibility         | 2-source rule, versionNotes, a skeptical-interviewer review pass per track, a "report an error" button |
| Bundle size from charts and motion | Lighthouse below 90 | Per-engine dynamic import, no heavy 3-D library (pseudo-3-D in SVG), d3 sub-packages only              |

## Owner actions (cannot be done by Claude)

1. Import the repository into Vercel. Set `NEXT_PUBLIC_SITE_URL`.
2. Choose a domain, if wanted (paid).

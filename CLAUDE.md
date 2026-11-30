# DataPath: working notes for Claude and contributors

DataPath is a learning and interview-prep platform for **Data Scientist** and **Data Engineer** careers,
plus shared foundations. It is a Next.js 16 app on Vercel, with content kept in the repo and Supabase
for optional accounts.

## Scope rules (decided by the owner, 2026-11-29)

- **Concepts only**: definitions, intuition, formulas, comparisons and interactive animations.
- **No coding content**: no code playgrounds, no in-browser Python or SQL execution, no "spot the bug" or "predict the output" questions.
- **No behavioral interview content.**
- **No AI feedback** on answers, and no calls to a model API (decided 2026-11-30).
- Go deep on data science models (every ML/DL model, how they differ, when to use each) and on statistics. Data engineering is covered at the concept level.

## Commands

| Command                                                 | Purpose                                                                          |
| ------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`                                           | Dev server on :3000 (guest mode without env vars)                                |
| `npm run build`                                         | Runs content validation (`prebuild`), then `next build` (about 190 static pages) |
| `npm run typecheck` / `npm run lint` / `npm run format` | TypeScript, ESLint, Prettier                                                     |
| `npm test`                                              | Vitest unit tests (`tests/unit`)                                                 |
| `npm run test:e2e`                                      | Playwright smoke tests against `next start` on :3100 (run `npm run build` first) |
| `npm run build:curriculum`                              | Regenerate `content/curriculum.json` from `scripts/build-curriculum.mjs`         |
| `npm run validate:content`                              | Curriculum freshness + schemas + cross-file rules                                |
| `npm run validate:links`                                | Also check every source URL (slow, needs network)                                |
| `npm run sources:md`                                    | Regenerate `content/sources.md` from `content/sources.json`                      |

## Architecture in one screen

- **Content** (`content/`): JSON and MDX validated by Zod schemas in `content/schema.ts` (authoritative). Rules are in `CONTENT_SPEC.md`, the workflow and QA checklist in `CONTENT_PIPELINE.md`, and progress in `CONTENT_STATUS.md`.
- **Loader** (`src/lib/content`, server-only): reads and validates content at build time. URL helpers live in `paths.ts` (`/data-scientist/level-2/ml.gradient-boosting` maps to module `ds.ml.gradient-boosting`).
- **Pages** (`src/app`): everything is statically generated except `/auth/callback` and the two `/practice/share` routes. Module pages render MDX through `next-mdx-remote/rsc` with KaTeX. MDX may only use `Animation`, `ModelCompare` and `Callout`.
- **Practice engine** (`src/lib/practice`): pure grading plug-ins, points, Elo mastery, SM-2 scheduling, readiness, question selection, the quiz session state machine and case-study progress. No React, unit-tested. The UI is in `src/components/practice` and `src/components/cases`; question text is rendered to HTML at build time (`src/lib/content/practice.ts`), so the browser ships no Markdown library.
- **Progress** (`src/lib/progress`): local-first stores. localStorage always; synced to Supabase through server actions (`src/app/actions/progress.ts`) when signed in.
- **Database** (`supabase/migrations`): user state only, with RLS (`user_id = auth.uid()`) on every table. Content ids are text references, not foreign keys.
- Full details: `ARCHITECTURE.md`.

## Conventions

- TypeScript strict with `noUncheckedIndexedAccess`. No `any` in app code.
- Server components by default; `"use client"` only for interactivity (progress, search, forms, animations).
- Server actions validate input with Zod and return `{ ok: true, data } | { ok: false, reason }`. They never throw to the client.
- The app must build and run **without any env vars** (guest mode). Never make Supabase a hard dependency of a page.
- Content edits: change the JSON or MDX, run `npm run build:curriculum && npm run validate:content`, and update `CONTENT_STATUS.md`.
- Never hand-edit `content/curriculum.json` or `content/sources.md`; they are generated.
- Version-dependent facts need a `versionNotes` entry with the version and the date checked. Unverified claims go in `needsReview`, never in prose.
- Content must be original: no copied text or questions; quotes under 15 words and attributed; interview-prep sites are `topics-only`.
- Accessibility: semantic HTML, labels on every control, visible focus, color never the only signal, and a reduced-motion fallback for every animation.
- Commit messages: `area(scope): summary` (e.g. `content(ds.ml): ...`, `app(practice): ...`).

## Rules for future sessions

1. Read `docs/plans/README.md` (the master plan and phase gates), `ARCHITECTURE.md`, `CONTENT_SPEC.md` and this file before changing structure. Follow the phase plan files in `docs/plans/`.
2. Ask the owner before any paid or irreversible step: creating cloud projects, buying domains, upgrading plans, or deleting user data.
3. Keep `npm run typecheck && npm run lint && npm test && npm run build && npm run test:e2e` green before committing app changes.
4. Do not change `content/schema.ts` casually. A schema change means updating `CONTENT_SPEC.md`, the validator and existing content in the same change.
5. Follow `DESIGN.md` for tokens, components and charts. Animations are lazy-loaded scenes in `src/animations/scenes/<id>.tsx`, listed in the generated `src/animations/registry.ts` (run `npm run build:curriculum` after adding one). Storyboards are in each `module.json > animations`; `src/animations/showcase-specs.ts` holds them for built scenes whose modules are not written yet. An id without a scene shows its static storyboard.
6. A box that can scroll sideways gets `data-scroll-label` inside a page that renders `FocusableOverflow`.
7. In content strings, write a literal dollar sign as `\\$` in JSON (`$` starts math); the validator rejects broken math.

# DataPath Architecture

Version 1.0 (2026-11-29). Read with [CONTENT_SPEC.md](CONTENT_SPEC.md) and [CLAUDE.md](CLAUDE.md).

## 1. Goals and constraints

- **What it is**: a learning and interview-prep platform for Data Scientist and Data Engineer careers, plus shared foundations.
- **Scope decision (2026-11-29)**: concepts, definitions, formulas and interactive animations only. There is **no in-browser code execution** (Pyodide, DuckDB-WASM and PGlite were considered in the original brief and dropped). Systems that cannot run in a browser anyway (Spark shuffles, Kafka partitions, Raft) are taught through animation components. This keeps the client bundle small and makes Lighthouse targets easy.
- **Hosting**: Vercel, designed to fit the **Hobby plan**.
- **Content**: lives in the repo, is validated by Zod, and is rendered statically.
- **Users**: there are no accounts. Everyone uses everything, and progress is kept in the browser's localStorage.
- **Open source, free, no accounts** (owner decision, 2026-11-30): no pricing, no sign-in, no server-side user data. Progress stays in the learner's browser.

### Vercel Hobby limits we design for (checked 2026-11-29, vercel.com/docs/limits and /docs/plans/hobby)

| Resource              | Hobby allowance     | Our usage                                                             |
| --------------------- | ------------------- | --------------------------------------------------------------------- |
| Function max duration | 300 s               | Server actions finish in under 1 s                                    |
| Fast Data Transfer    | 100 GB / month      | Static HTML and JS, about 150 KB per page, so roughly 600k page views |
| Fast Origin Transfer  | 10 GB / month       | Mostly static, served from the CDN cache                              |
| CDN requests          | 1M / month          | Static assets have immutable hashes                                   |
| Function invocations  | 1M / month          | Only for auth callbacks, server actions and OG images                 |
| Active CPU            | 4 CPU-hours / month | OG images are cached; there is no SSR on content pages                |
| Image transformations | 5,000 / month       | Prefer SVG and static images; `next/image` is used sparingly          |
| Build duration        | 45 min              | The build is about 200 static pages plus validation                   |

Hobby is for **non-commercial** use, which fits a free, open-source project. The site is fully static apart from the share-card routes, so any static host would also work.

## 2. Key decisions

| Decision      | Choice                                                                                      | Why                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Framework     | Next.js 16 (App Router), React 19, TypeScript strict                                        | Static generation for content, first-class on Vercel                                   |
| Styling       | Tailwind CSS 4 + shadcn/ui (copied components)                                              | Design tokens arrive in Prompt 3; no runtime CSS-in-JS                                 |
| Content       | JSON + MDX in `content/`, Zod schemas in `content/schema.ts`                                | Content is reviewed like code and validated in CI                                      |
| MDX rendering | `next-mdx-remote/rsc` + remark-gfm + remark-math + rehype-katex                             | Compiles at build time in server components; KaTeX for formulas; no client MDX runtime |
| User data     | None on the server; localStorage in the browser                                             | No accounts (section 3)                                                                |
| Search        | Orama, with the index built statically at build time and searched in the browser            | No server cost, instant results                                                        |
| Analytics     | `@vercel/analytics` (PostHog optional later)                                                | Zero configuration on Vercel                                                           |
| State         | Server components for content; React state plus a `ProgressStore` abstraction on the client | No global state library needed                                                         |
| Tests         | Vitest (unit), Playwright (smoke and end-to-end)                                            | Fast unit tests plus real-browser checks                                               |

## 3. No accounts, no server data

DataPath is an open-source, free reference. The owner decided on 2026-11-30 that it has no sign-in and
stores nothing about learners on a server. An earlier design used Supabase for optional accounts and
sync; that code, its migration and its dependencies were removed the same day.

Consequences:

- Progress, practice history, case work and flags live in localStorage and stay on one browser.
- There is no database, no secrets and no personal data to protect, so previews, CI and forks run with
  no configuration.
- Corrections go through GitHub issues: the flag dialog links to a prefilled issue.
- If cross-device continuity is ever wanted, the preferred route is export and import of the local
  data as a file, not accounts.

## 4. System overview

```mermaid
flowchart LR
  subgraph Repo["Git repo"]
    C[content/*.json, *.mdx] --> V[validate-content.ts]
    S[content/schema.ts] --> V
    S --> L[src/lib/content loader]
    C --> L
  end
  subgraph Build["next build (Vercel)"]
    L --> SSG[Static pages: tracks, modules, practice shells]
    L --> IDX[search-index.json]
    L --> OG[OG image routes, cached]
  end
  subgraph Browser
    SSG --> UI[React UI + animations]
    IDX --> ORAMA[Orama search]
    UI --> PS{ProgressStore}
    PS --> LS[(localStorage)]
  end
  UI --> VA[Vercel Analytics]
```

## 5. Folder structure

```
content/                    # all learning content (see CONTENT_SPEC.md)
scripts/                    # build-curriculum, validate-content, build-sources-md
src/
  app/                      # Next.js App Router routes (section 6)
    search-index.json/      # statically generated search index
  components/
    content/                # MDX components: Animation, ModelCompare, Callout
    layout/                 # header, footer, nav
    ui/                     # shadcn/ui primitives
  lib/
    content/                # typed loaders over content/ (server-only)
    practice/               # engine interfaces, scoring, SRS (Prompt 4 plugs in here)
    progress/               # ProgressStore over localStorage
    site.ts                 # site and repository URLs
    utils.ts
tests/
  unit/                     # Vitest
  e2e/                      # Playwright
```

## 6. Routes and rendering strategy

| Route                                             | Purpose                                                              | Rendering                                                                                                      |
| ------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `/`                                               | Landing page                                                         | SSG                                                                                                            |
| `/tracks/data-scientist`, `/tracks/data-engineer` | Track roadmap (levels, areas, modules)                               | SSG                                                                                                            |
| `/foundations`                                    | Foundations roadmap                                                  | SSG                                                                                                            |
| `/[track]/[level]/[module]`                       | Module page: lesson, definitions, formulas, comparisons, MCQ preview | SSG via `generateStaticParams` (only authored modules are generated; planned modules get a "coming soon" page) |
| `/roadmap`                                        | Full prerequisite graph                                              | SSG                                                                                                            |
| `/practice`                                       | Practice hub                                                         | SSG shell + client state                                                                                       |
| `/practice/mcq`                                   | MCQ sessions                                                         | SSG shell with question metadata; client engine                                                                |
| `/practice/data/[module]`                         | One module's questions, pre-rendered to HTML                         | Static route handler, fetched when a session starts                                                            |
| `/practice/mcq/bank`                              | Question bank with filters                                           | SSG; filters live in the query string; options and corrections are fetched per module                          |
| `/practice/share` and `/practice/share/card`      | A shared result and its social preview image                         | Dynamic: the result travels in the query string and is not verified                                            |
| `/practice/cases` and `/practice/cases/[case]`    | Case studies                                                         | SSG shell; the step-by-step workspace is a client component, saved as the learner types                        |
| `/dashboard`                                      | Personal progress                                                    | Static shell, client-rendered from the ProgressStore                                                           |
| `/search`                                         | Search                                                               | SSG shell + Orama in the browser                                                                               |
| `/about`                                          | About, sources, licenses                                             | SSG                                                                                                            |
| `/search-index.json`                              | Search index                                                         | Static route handler (`force-static`)                                                                          |

URL scheme: `[track]` is the track id (`foundations`, `data-scientist`, `data-engineer`), `[level]` is `level-0` to `level-4`, and `[module]` is the module id without the track prefix (`ds.ml.knn` becomes `ml.knn`). Module pages are statically generated, so content updates ship with each deploy. Incremental regeneration (ISR) is not needed because content changes only through git.

## 7. Content loading pipeline

1. `scripts/build-curriculum.mjs` generates `content/curriculum.json` from the curriculum tables.
2. `scripts/validate-content.ts` checks schemas and cross-file rules. It runs in CI and in `prebuild`.
3. `src/lib/content/*` (server-only) reads files with `fs` and parses them with the same Zod schemas. Results are memoized per build process.
4. Module pages compile `lesson.mdx` through `next-mdx-remote/rsc` with KaTeX. MDX may only use whitelisted components (`Animation`, `ModelCompare`, `Callout`). Unknown components fail the build.
5. `search-index.json` is built from module titles, summaries, definitions and model profiles.

## 8. Data model

There is no database. Learner state is a handful of versioned localStorage keys (`datapath:v1:*`):
module progress, the daily activity log, practice history (review cards, topic mastery, per-question
tallies, passed module quizzes), the last 100 attempts, flags and case work. Content ids are the
stable ids the validator guarantees.

## 9. Progress and scoring model

- **Local first**: module progress and activity go through `src/lib/progress/store.ts`; practice history (mastery, review cards, tallies), attempts and flags through `src/lib/progress/practice-store.ts`. localStorage is always written first.
- **Case studies** (`src/lib/practice/case-session.ts`): steps unlock in order. Choice and numeric steps are auto-graded; written and design steps are self-assessed against the rubric. Each hint costs 10% of its step. Work is saved locally on every change (`case-store.ts`).
- **Module progress**: `not_started`, then `in_progress` (lesson opened), then `completed` (lesson opened and module quiz at 70% or more). A quiz passed before the lesson was opened completes the module on the first visit. A learner can reopen a completed module.
- **Skill-tree state** is derived, never stored (`src/lib/progress/derive.ts`): a module is `locked` only by prerequisites that are themselves published, and every lesson stays openable.
- **Activity log**: the local store records which modules were touched each day. Streaks and the dashboard heatmap are derived from it.
- **Points**: difficulty × 10, with a time bonus in timed mode and a streak multiplier (Prompt 4).
- **Topic mastery**: an Elo-style rating per tag, updated from each response (question difficulty acts as the opponent rating).
- **Spaced repetition**: SM-2-style ease, interval and repetitions per question. A correct answer given before the card is due leaves the schedule unchanged; a miss always resets it.
- **Readiness % per track** combines three parts: a coverage share (modules completed weighted by level), a mastery share (mean topic rating mapped to 0–1 across the track's tags) and a recency decay. The exact formula lives in `src/lib/practice/readiness.ts` and is unit-tested.

## 10. Plug-in interface for the practice engine (Prompt 4)

```ts
// src/lib/practice/types.ts
export interface QuestionPlugin<Q, A> {
  type: string; // "single" | "multi" | "ordering"
  isAnswerComplete(q: Q, a: A | undefined): boolean;
  grade(q: Q, a: A): { correct: boolean; partial: number }; // partial in [0,1]
}
export interface CaseStepPlugin<S, A> {
  type: string; // "written" | "choice" | "numeric" | "design"
  grade(step: S, a: A): { autoScore?: number; needsSelfAssessment: boolean };
}
export interface ScoringStrategy {
  points(input: ScoreInput): number;
}
export interface Scheduler {
  next(state: SrsState, quality: 0 | 1 | 2 | 3 | 4 | 5, now: Date): SrsState;
}
```

The renderers (UI) register against these types. Grading is pure and unit-tested, and has no React dependency.

## 11. Caching, SEO and OG images

- Content pages are static. Vercel's CDN serves them with immutable assets.
- `generateMetadata` per module (title, description from the summary, canonical URL). `sitemap.ts` and `robots.ts` are generated from the curriculum (Prompt 5 polishes them).
- OG images come from `opengraph-image.tsx` per module and are statically generated at build time, so there is no runtime CPU cost.

## 12. Accessibility and performance budget

- Targets: LCP under 2 s on mid-range mobile, CLS under 0.05, INP under 200 ms, Lighthouse 90+.
- JS budget: under 120 KB gzipped for a module page before animations. Animations are lazy-loaded per component with `next/dynamic`.
- KaTeX CSS loads only on pages with formulas. Fonts use `next/font` (self-hosted, `display: swap`).
- Semantic HTML, a skip link, visible focus states, prefers-reduced-motion respected (every AnimationSpec has a static fallback), and color is never the only signal.

## 13. Error handling

- A content error fails the build (the validator), never production.
- Route-level `error.tsx` and `not-found.tsx` are in place. Planned modules get a friendly "coming soon" page, not a 404.
- Every localStorage read and write is wrapped so that blocked or full storage degrades to an unsaved session, never an error.

## 14. Environment variables

| Variable               | Where  | Required    | Purpose                                         |
| ---------------------- | ------ | ----------- | ----------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | server | recommended | Canonical URLs, sitemap, robots and share cards |

`.env.example` documents it. Nothing secret is needed.

## 15. CI

GitHub Actions (`.github/workflows/ci.yml`) runs on every push and pull request: install, typecheck, lint, content validation (`build:curriculum --check` plus the validator), unit tests, build, then Playwright smoke tests against `next start`.

## 16. Deployment (Vercel)

1. Import the GitHub repo into Vercel (framework preset Next.js). The build command is `npm run build`, which runs content validation via `prebuild`.
2. Set `NEXT_PUBLIC_SITE_URL`.
3. Every pull request gets a preview deployment.
4. Custom domain, if wanted: add it in Vercel.

Creating the Vercel project and buying a domain are the owner's actions. Nothing here requires a paid plan.

# Plan: Launch readiness

Runs at the end of Prompt 5. Some items (the error button, SEO basics) can land earlier.

## Product finish items

| Item                                           | Details                                                                                                                                                                                                                                       | Where                                    |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| "Report an error" on every question and module | A local flag plus a link to a prefilled GitHub issue (no accounts). Reasons: wrong answer, unclear, typo, outdated, other. Done for questions.                                                                                                | MCQ feedback, module footer, case review |
| SEO                                            | Per-page `generateMetadata` (done for modules); per-module OG images from `opengraph-image.tsx`; JSON-LD `Course` and `LearningResource` on track and module pages; canonical URLs; sitemap with `lastModified` from `lastReviewedAt`; robots | `src/app/**`                             |
| Privacy                                        | Short page: no accounts, no cookies, what localStorage holds and how to clear it, cookie-less Vercel Analytics on production                                                                                                                  | `/privacy`                               |
| Error monitoring                               | Default: Vercel's built-in function logs and runtime errors. Optional Sentry (free developer tier) is an **owner decision** because it adds an account and a third-party data processor.                                                      | `instrumentation.ts` if adopted          |

## Audits

1. Lighthouse (mobile, throttled) on `/`, a track page, a module page with scenes, `/practice/mcq` and `/dashboard`: 90+ in Performance, Accessibility, Best Practices and SEO. Record the scores in DESIGN.md.
2. axe-core run in Playwright on the same pages: zero serious or critical violations.
3. Manual checks: keyboard-only walkthrough of quiz and case, screen-reader spot check (NVDA or VoiceOver) on a module page and quiz, reduced-motion and forced-colors modes.
4. `npm run validate:links`: fix every broken link and note bot-blocked ones.

## Go-live checklist (owner steps are marked)

- [x] Licenses: MIT for code (`LICENSE`), CC BY 4.0 for content (`LICENSE-CONTENT.md`), chosen 2026-11-30.
- [ ] **Owner**: import the GitHub repository into Vercel (Next.js preset, build command `npm run build`).
- [ ] Set `NEXT_PUBLIC_SITE_URL` in Vercel.
- [ ] **Owner (paid, optional)**: buy and attach a domain.
- [ ] Optional: enable Vercel Analytics (cookie-less) in the project settings.
- [ ] Smoke-test production: open a module, finish a quiz, resume a case, check the dashboard.
- [x] README with run and contribution notes (2026-11-30). A fuller CONTRIBUTING guide is optional.

## Done when

All audits pass, the checklist is complete, and a short `LAUNCH.md` records the production URL, the env vars set (names only), the audit scores and any known issues.

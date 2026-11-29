# Plan: Launch readiness

Runs at the end of Prompt 5. Some items (the error button, SEO basics) can land earlier.

## Product finish items

| Item                                           | Details                                                                                                                                                                                                                                       | Where                                    |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| "Report an error" on every question and module | Uses the `flagContent` action (signed in) or a local queue that syncs on sign-in. Reasons: wrong answer, unclear, typo, outdated, other. Optional note, max 2,000 characters.                                                                 | MCQ feedback, module footer, case review |
| SEO                                            | Per-page `generateMetadata` (done for modules); per-module OG images from `opengraph-image.tsx`; JSON-LD `Course` and `LearningResource` on track and module pages; canonical URLs; sitemap with `lastModified` from `lastReviewedAt`; robots | `src/app/**`                             |
| Privacy                                        | Privacy page covering accounts (email for magic links), analytics (Vercel Analytics, no cookies), localStorage use, data deletion on request; link in the footer                                                                              | `/privacy`                               |
| Error monitoring                               | Default: Vercel's built-in function logs and runtime errors. Optional Sentry (free developer tier) is an **owner decision** because it adds an account and a third-party data processor.                                                      | `instrumentation.ts` if adopted          |

## Audits

1. Lighthouse (mobile, throttled) on `/`, a track page, a module page with scenes, `/practice/mcq` and `/dashboard`: 90+ in Performance, Accessibility, Best Practices and SEO. Record the scores in DESIGN.md.
2. axe-core run in Playwright on the same pages: zero serious or critical violations.
3. Manual checks: keyboard-only walkthrough of quiz and case, screen-reader spot check (NVDA or VoiceOver) on a module page and quiz, reduced-motion and forced-colors modes.
4. `npm run validate:links`: fix every broken link and note bot-blocked ones.

## Go-live checklist (owner steps are marked)

- [ ] **Owner**: create the Supabase project (free) and run `supabase/migrations/0001_init.sql`.
- [ ] **Owner**: in Supabase Auth, enable email magic links and add redirect URLs `https://<domain>/auth/callback` and `https://*-<team>.vercel.app/auth/callback`.
- [ ] **Owner**: push to GitHub and import into Vercel (Next.js preset, build command `npm run build`).
- [ ] Set environment variables in Vercel:
  - `NEXT_PUBLIC_SITE_URL`
  - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or use the Supabase Marketplace integration)
  - `FEATURE_AI_FEEDBACK=false`
- [ ] **Owner (paid, optional)**: buy and attach a domain.
- [ ] Enable Vercel Analytics in the project settings.
- [ ] Check that a preview deployment works in guest mode and that production sign-in works end to end.
- [ ] Smoke-test production: sign in, open a module, finish a quiz, resume a case, and see progress on another device.
- [ ] **Owner decision**: AI feedback in production. Needs `ANTHROPIC_API_KEY` (paid usage) and `FEATURE_AI_FEEDBACK=true`. Rate limits are already in the plan.
- [ ] **Owner awareness**: Vercel Hobby is for non-commercial use, so monetization requires Pro. Supabase free projects pause after 7 days idle.

## Done when

All audits pass, the checklist is complete, and a short `LAUNCH.md` records the production URL, the env vars set (names only), the audit scores and any known issues.

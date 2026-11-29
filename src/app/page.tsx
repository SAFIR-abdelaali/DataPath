import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  getContentStats,
  getCurriculum,
  getModulesByTrack,
  getTrack,
  isAuthored,
  trackHref,
} from "@/lib/content";
import { HeroVisual } from "@/components/landing/hero-visual";
import { TrackMotif } from "@/components/track/motif";
import { CountUp, Lift } from "@/components/ui/motion-extras";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STEPS = [
  ["Pick your altitude", "Start at your level in either track, from absolute beginner to staff."],
  ["See the idea move", "Read the concept, then drag, slide and break the animation that shows it."],
  ["Get asked why", "Answer questions that explain every wrong option, then work multi-step cases."],
  ["Follow your progress", "Completing lessons unlocks what builds on them and shows where to go next."],
] as const;

const CAREERS = [
  { id: "data-scientist", tone: "ds", cta: "Explore Data Scientist" },
  { id: "data-engineer", tone: "de", cta: "Explore Data Engineer" },
] as const;

function areaList(id: "data-scientist" | "data-engineer") {
  return getTrack(id)!
    .areas.slice(0, 6)
    .map((a) => a.title);
}

export default function Home() {
  const stats = getContentStats();
  const animationsBuilt = getCurriculum().animations.filter((a) => a.status === "built").length;
  const count = (id: "foundations" | "data-scientist" | "data-engineer") => {
    const mods = getModulesByTrack(id);
    return { total: mods.length, published: mods.filter(isAuthored).length };
  };
  const foundations = getTrack("foundations")!;

  return (
    <>
      <section className="grid items-center gap-8 pt-4 pb-14 lg:grid-cols-2 lg:pt-10">
        <div>
          <p className="text-ink-muted m-0 font-mono text-xs tracking-widest uppercase">
            Data science · Data engineering
          </p>
          <h1 className="mt-3 mb-4 text-[clamp(2.2rem,1.4rem+3.4vw,3.9rem)] leading-[1.05]">
            From zero to <span className="text-accent">interview-ready</span> in&nbsp;data
          </h1>
          <p className="text-ink-secondary m-0 max-w-[52ch] text-lg">
            Learn how every model, statistical method and data system actually works: definitions, intuition,
            formulas and animations you can take apart.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/foundations" className="no-underline">
                Start with the foundations <ArrowRight size={18} aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/data-scientist/level-2/ml.choosing-a-model" className="no-underline">
                Which model should I use?
              </Link>
            </Button>
          </div>
        </div>
        <HeroVisual />
      </section>

      <section aria-label="Published content" className="border-line border-y py-5">
        <dl className="m-0 flex flex-wrap justify-between gap-6">
          {(
            [
              [stats.modules, "modules mapped"],
              [stats.authored, "lessons published"],
              [animationsBuilt, "interactive animations"],
              [stats.mcqs, "explained questions"],
              [stats.models, "model profiles"],
            ] as const
          ).map(([value, label]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-ink-muted text-sm">{label}</dt>
              <dd className="font-display m-0 text-3xl font-bold">
                <CountUp value={value} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-14 grid gap-5 lg:grid-cols-2">
        {CAREERS.map((c) => {
          const t = getTrack(c.id)!;
          const n = count(c.id);
          return (
            <Lift key={c.id}>
              <section
                aria-labelledby={`t-${c.id}`}
                className={cn(
                  "bg-surface-1 flex h-full flex-col rounded-lg border p-6",
                  c.tone === "ds" ? "border-ds/35" : "border-de/35",
                )}
              >
                <div className="flex items-center justify-between gap-4">
                  <h2 id={`t-${c.id}`} className="m-0 text-2xl">
                    {t.title}
                  </h2>
                  <TrackMotif track={c.id} className="max-w-32 sm:max-w-44" />
                </div>
                <p className={cn("m-0 font-medium", c.tone === "ds" ? "text-ds" : "text-de")}>{t.tagline}</p>
                <p className="text-ink-secondary">{t.description}</p>
                <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                  {areaList(c.id).map((a) => (
                    <li
                      key={a}
                      className="border-line text-ink-secondary rounded-full border px-3 py-0.5 text-xs"
                    >
                      {a}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
                  <span className="text-ink-muted font-mono text-xs">
                    {n.total} modules · {n.published} published
                  </span>
                  <Button asChild variant={c.tone}>
                    <Link href={trackHref(c.id)} className="no-underline">
                      {c.cta} <ArrowRight size={16} aria-hidden />
                    </Link>
                  </Button>
                </div>
              </section>
            </Lift>
          );
        })}
      </div>

      <section
        aria-labelledby="t-foundations"
        className="border-line bg-surface-1 mt-5 grid items-center gap-4 rounded-lg border p-6 md:grid-cols-[minmax(0,1fr)_auto]"
      >
        <div>
          <h2 id="t-foundations" className="m-0 text-xl">
            {foundations.title}
          </h2>
          <p className="text-ink-secondary m-0">{foundations.description} Both tracks build on these.</p>
        </div>
        <Button asChild variant="secondary">
          <Link href="/foundations" className="no-underline">
            {count("foundations").total} modules <ArrowRight size={16} aria-hidden />
          </Link>
        </Button>
      </section>

      <section aria-labelledby="how" className="mt-16">
        <h2 id="how" className="mt-0">
          How it works
        </h2>
        <ol className="m-0 mt-6 grid list-none gap-0 p-0 md:grid-cols-4">
          {STEPS.map(([title, body], i) => (
            <li
              key={title}
              className="border-line relative border-l pb-6 pl-6 md:border-t md:border-l-0 md:pt-6 md:pr-5 md:pl-0"
            >
              <span
                aria-hidden
                className="bg-surface-2 border-accent text-ink absolute top-0 -left-3 grid size-6 place-items-center rounded-full border font-mono text-[11px] md:-top-3 md:left-0"
              >
                {i + 1}
              </span>
              <h3 className="m-0 text-base">{title}</h3>
              <p className="text-ink-secondary m-0 mt-1 text-sm">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-accent-soft border-accent/40 mt-14 flex flex-wrap items-center justify-between gap-4 rounded-lg border p-6">
        <div>
          <h2 className="m-0 text-xl">Try one idea right now</h2>
          <p className="text-ink-secondary m-0">
            Drag points and watch gradient boosting, trees and nearest neighbors change their minds.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/data-scientist/level-1/ml.knn" className="no-underline">
              Open k-nearest neighbors
            </Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/practice" className="no-underline">
              Practice questions
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}

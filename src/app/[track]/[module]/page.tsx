import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import { ArrowLeft, ArrowRight, ChevronRight, ExternalLink, FileQuestion, FlaskConical } from "lucide-react";
import {
  getAllModules,
  getModule,
  getModulesByTrack,
  getModuleContent,
  getLesson,
  getMcqs,
  getCasesForModule,
  getPlace,
  getSource,
  getTrack,
  isAuthored,
  moduleHref,
  parseModuleParams,
  trackHref,
} from "@/lib/content";
import { compileLesson, Md } from "@/components/content/mdx";
import { Definitions } from "@/components/alive/definitions";
import { TocCollapsible, TocSidebar, type TocItem } from "@/components/module/toc";
import { CopyButton } from "@/components/module/copy-button";
import { FocusableOverflow } from "@/components/ui/focusable-overflow";
import { Badge } from "@/components/ui/badges";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/feedback";
import { AnimationMount } from "@/animations/runtime/animation-mount";
import { sceneLoaders } from "@/animations/registry";
import { showcaseSpecs } from "@/animations/showcase-specs";
import type { CurriculumModule } from "@content/schema";

type Params = { track: string; module: string };

export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return getAllModules().map((m) => {
    const [track, module] = moduleHref(m).split("/").filter(Boolean);
    return { track: track!, module: module! };
  });
}

function resolve(p: Params) {
  const parsed = parseModuleParams(p);
  const mod = parsed && getModule(parsed.moduleId);
  return mod && mod.track === parsed.track ? mod : undefined;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const mod = resolve(await params);
  return mod
    ? { title: mod.title, description: mod.summary, alternates: { canonical: moduleHref(mod) } }
    : {};
}

/**
 * The modules before and after this one in the learning path. The foundations are one chain that
 * then forks: both career paths start where it ends.
 */
function neighbors(mod: CurriculumModule) {
  const published = (track: CurriculumModule["track"]) => getModulesByTrack(track).filter(isAuthored);
  const own = published(mod.track);
  const i = own.findIndex((m) => m.id === mod.id);
  const previous = own[i - 1] ?? (mod.track === "foundations" ? undefined : published("foundations").at(-1));
  const forks =
    mod.track === "foundations"
      ? [published("data-scientist")[0], published("data-engineer")[0]].filter((m) => m !== undefined)
      : [];
  return { previous, next: own[i + 1] ? [own[i + 1]!] : forks };
}

/** A link to a neighboring module in the path. */
function PathLink({ mod, direction }: { mod: CurriculumModule; direction: "previous" | "next" }) {
  const Icon = direction === "next" ? ArrowRight : ArrowLeft;
  return (
    <Link
      href={moduleHref(mod)}
      className="border-line bg-surface-1 hover:border-accent group text-ink flex items-center justify-between gap-4 rounded-lg border p-4 no-underline transition-colors"
    >
      <span>
        <span className="text-ink-muted block font-mono text-[11px] tracking-widest uppercase">
          {direction === "next" ? "Next module" : "Previous module"}
        </span>
        <span className="font-display block text-lg font-semibold">{mod.title}</span>
      </span>
      <Icon size={20} aria-hidden className="text-accent shrink-0" />
    </Link>
  );
}

function Header({ mod }: { mod: CurriculumModule }) {
  const track = getTrack(mod.track)!;
  const place = getPlace(mod);
  const prereqs = mod.prerequisites
    .map((id) => getModule(id))
    .filter((m) => m !== undefined)
    .map((m) => ({ id: m.id, title: m.title, href: moduleHref(m) }));
  const accent = { foundations: "text-fnd", "data-scientist": "text-ds", "data-engineer": "text-de" }[
    mod.track
  ];
  return (
    <header className="mb-6">
      <nav aria-label="Breadcrumb">
        <ol className="text-ink-muted m-0 flex list-none flex-wrap items-center gap-1.5 p-0 text-sm">
          <li>
            <Link href={trackHref(mod.track)} className={`${accent} no-underline hover:underline`}>
              {track.title}
            </Link>
          </li>
          <ChevronRight size={14} aria-hidden />
          <li>
            Chapter {place.number}: {place.chapter.title}
          </li>
        </ol>
      </nav>
      <h1 className="mt-3 mb-3">{mod.title}</h1>
      <p className="text-ink-secondary m-0 max-w-[62ch] text-lg">{mod.summary}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Badge>
          Step {place.step} of {place.steps}
        </Badge>
        <span className="text-ink-muted font-mono text-xs">{mod.estimatedMinutes} min</span>
      </div>
      {prereqs.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-ink-muted text-sm">Builds on</span>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {prereqs.map((p) => (
              <li key={p.id}>
                <Link
                  href={p.href}
                  className="border-line bg-surface-1 text-ink-secondary hover:text-ink inline-flex rounded-full border px-3 py-1 text-xs no-underline"
                >
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}

function ComingSoon({ mod }: { mod: CurriculumModule }) {
  const previews = mod.animations.filter((id) => sceneLoaders[id] && showcaseSpecs[id]);
  return (
    <article className="mx-auto max-w-4xl">
      <Header mod={mod} />
      <section className="border-line bg-surface-1 rounded-lg border border-dashed p-5">
        <h2 className="mt-0">Coming soon</h2>
        <p className="text-ink-secondary">This lesson is planned. You will learn to:</p>
        <ul>
          {mod.objectives.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
        <p className="text-ink-muted text-sm">Interviewers ask: {mod.interviewPatterns.join(" · ")}</p>
      </section>
      {previews.map((id) => (
        <section key={id} aria-label="Animation preview">
          <h2>Preview the animation</h2>
          <AnimationMount spec={showcaseSpecs[id]!} fallback={null} />
        </section>
      ))}
    </article>
  );
}

export default async function ModulePage({ params }: { params: Promise<Params> }) {
  const mod = resolve(await params);
  if (!mod) notFound();
  if (!isAuthored(mod)) return <ComingSoon mod={mod} />;

  const content = getModuleContent(mod.id);
  const lesson = getLesson(mod.id);
  if (!content || !lesson) notFound();
  const mcqs = getMcqs(mod.id);
  const cases = getCasesForModule(mod.id);
  const compiled = await compileLesson(lesson.body, content.animations);
  const { previous, next } = neighbors(mod);

  const toc: TocItem[] = [
    { id: "objectives", text: "What you will learn" },
    {
      id: "lesson",
      text: "Lesson",
      children: compiled.headings.filter((h) => h.depth === 2),
    },
    { id: "definitions", text: "Key definitions" },
    ...(content.formulas.length ? [{ id: "formulas", text: "Formulas" }] : []),
    ...(content.comparisons.length ? [{ id: "comparisons", text: "Side by side" }] : []),
    { id: "examples", text: "Worked examples" },
    { id: "pitfalls", text: "Interview pitfalls" },
    { id: "practice", text: "Practice" },
    { id: "reading", text: "Further reading" },
  ];

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-10">
      <FocusableOverflow targetId="module-article" />
      <article id="module-article" className="min-w-0">
        <Header mod={mod} />
        <div className="lg:hidden">
          <TocCollapsible items={toc} />
        </div>

        <section id="objectives" aria-labelledby="objectives-h">
          <h2 id="objectives-h">What you will learn</h2>
          <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
            {mod.objectives.map((o, i) => (
              <li key={o} className="border-line bg-surface-1 flex gap-3 rounded-md border p-3 text-sm">
                <span className="text-ink-muted font-mono text-xs leading-5" aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                {o}
              </li>
            ))}
          </ul>
        </section>

        <section id="lesson" aria-labelledby="lesson-h">
          <h2 id="lesson-h" className="sr-only">
            Lesson
          </h2>
          {compiled.content}
        </section>

        <section id="definitions" aria-labelledby="definitions-h">
          <h2 id="definitions-h">Key definitions</h2>
          <Definitions
            items={content.definitions.map((d) => ({
              key: d.term,
              term: <Md>{d.term}</Md>,
              body: (
                <>
                  <Md>{d.definition}</Md>
                  <p className="text-ink-secondary border-accent/50 border-l-2 pl-3">
                    <span className="text-ink-muted">In plain words: </span>
                    {d.plain}
                  </p>
                </>
              ),
            }))}
          />
        </section>

        {content.formulas.length > 0 && (
          <section id="formulas" aria-labelledby="formulas-h">
            <h2 id="formulas-h">Formulas</h2>
            <div className="grid gap-4">
              {content.formulas.map((f) => (
                <figure key={f.name} className="border-line bg-surface-1 m-0 rounded-lg border">
                  <figcaption className="border-line flex items-center justify-between gap-3 border-b px-4 py-2">
                    <h3 className="m-0 text-base">{f.name}</h3>
                    <CopyButton text={f.latex} label="Copy LaTeX" />
                  </figcaption>
                  <div data-scroll-label={`${f.name} formula`} className="overflow-x-auto px-4">
                    <Md>{`$$\n${f.latex}\n$$`}</Md>
                  </div>
                  <dl className="border-line m-0 grid grid-cols-[max-content_minmax(0,1fr)] gap-x-4 gap-y-1 border-t px-4 py-3 text-sm">
                    {f.symbols.map((s) => (
                      <div key={s.symbol} className="contents">
                        <dt>
                          <Md>{`$${s.symbol}$`}</Md>
                        </dt>
                        <dd className="text-ink-secondary m-0 self-center">{s.meaning}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="border-line text-ink-secondary m-0 border-t px-4 py-2.5 text-sm">
                    <span className="text-ink font-medium">Intuition: </span>
                    {f.intuition}
                  </p>
                </figure>
              ))}
            </div>
          </section>
        )}

        {content.comparisons.length > 0 && (
          <section id="comparisons" aria-labelledby="comparisons-h">
            <h2 id="comparisons-h">Side by side</h2>
            {content.comparisons.map((c) => (
              <div key={c.title}>
                <h3>{c.title}</h3>
                <div
                  className="border-line bg-surface-1 overflow-x-auto rounded-lg border"
                  role="region"
                  aria-label={c.title}
                  tabIndex={0}
                >
                  <table className="m-0 w-full text-sm">
                    <thead>
                      <tr>
                        <th scope="col" className="bg-surface-1 sticky left-0">
                          <span className="sr-only">Option</span>
                        </th>
                        {c.dimensions.map((d) => (
                          <th scope="col" key={d} className="min-w-36">
                            {d}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {c.items.map((it) => (
                        <tr key={it.name} className="hover:bg-surface-2">
                          <th scope="row" className="bg-surface-1 sticky left-0 min-w-32">
                            {it.name}
                          </th>
                          {it.values.map((v, i) => (
                            <td key={i}>{v}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Callout kind="tip" title="Verdict">
                  <Md>{c.verdict}</Md>
                </Callout>
              </div>
            ))}
          </section>
        )}

        <section id="examples" aria-labelledby="examples-h">
          <h2 id="examples-h">Worked examples</h2>
          <div className="grid gap-4">
            {content.workedExamples.map((w) => (
              <div key={w.title} className="border-line bg-surface-1 rounded-lg border p-4">
                <h3 className="mt-0 text-base">{w.title}</h3>
                <Md>{w.problem}</Md>
                <details className="border-line mt-3 border-t pt-3">
                  <summary className="text-accent cursor-pointer text-sm font-medium">Show solution</summary>
                  <div data-scroll-label={`Solution: ${w.title}`} className="mt-2 overflow-x-auto">
                    <Md>{w.solution}</Md>
                  </div>
                </details>
              </div>
            ))}
          </div>
        </section>

        <section id="pitfalls" aria-labelledby="pitfalls-h">
          <h2 id="pitfalls-h">Common interview pitfalls</h2>
          {content.pitfalls.map((p) => (
            <Callout key={p.title} kind="warning" title={p.title}>
              <Md>{p.explanation}</Md>
              <p>
                <span className="text-ink font-medium">What it signals: </span>
                {p.interviewerSignal}
              </p>
            </Callout>
          ))}
        </section>

        <section id="practice" aria-labelledby="practice-h">
          <h2 id="practice-h">Practice</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="border-line bg-surface-1 flex flex-col items-start gap-2 rounded-lg border p-4">
              <FileQuestion size={20} strokeWidth={1.5} className="text-ink-muted" aria-hidden />
              <p className="m-0 text-sm">{mcqs.length} questions, with every option explained.</p>
              <Button asChild variant="secondary" size="sm">
                <Link href={`/practice/mcq?mode=learn&module=${mod.id}`}>Practise this module</Link>
              </Button>
            </div>
            {cases.map((c) => (
              <div
                key={c.id}
                className="border-line bg-surface-1 flex flex-col items-start gap-2 rounded-lg border p-4"
              >
                <FlaskConical size={20} strokeWidth={1.5} className="text-ink-muted" aria-hidden />
                <p className="m-0 text-sm">Case study, about {c.estimatedMinutes} minutes.</p>
                <Button
                  asChild
                  variant="secondary"
                  size="sm"
                  className="h-auto min-h-8 max-w-full py-1.5 text-left whitespace-normal"
                >
                  <Link href={`/practice/cases/${c.id}`}>{c.title}</Link>
                </Button>
              </div>
            ))}
          </div>
        </section>

        <section id="reading" aria-labelledby="reading-h">
          <h2 id="reading-h">Further reading</h2>
          <ul className="m-0 list-none p-0">
            {content.furtherReading.map((r) => (
              <li key={r.url} className="border-line border-b py-2 text-sm">
                <a href={r.url} rel="noopener noreferrer" target="_blank" className="inline-flex gap-1.5">
                  {r.title}
                  <ExternalLink size={13} className="mt-1 shrink-0" aria-hidden />
                </a>
                <span className="text-ink-muted block text-xs">
                  {getSource(r.sourceId)?.license ?? "see source"}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-ink-muted text-xs">Last reviewed {content.lastReviewedAt}.</p>
        </section>

        <footer className="mt-10 grid gap-4">
          <div className="border-line bg-surface-1 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
            <div className="min-w-0 flex-1 basis-64">
              <p className="text-ink m-0 font-semibold">Finished this lesson?</p>
              <p className="text-ink-secondary m-0 text-sm">
                Check what you understood with its {mcqs.length}-question quiz.
              </p>
            </div>
            <Button asChild>
              <Link href={`/practice/mcq?mode=module&module=${mod.id}`} className="no-underline">
                Take the module quiz <ArrowRight size={16} aria-hidden />
              </Link>
            </Button>
          </div>
          {previous && <PathLink mod={previous} direction="previous" />}
          {next.map((m) => (
            <PathLink key={m.id} mod={m} direction="next" />
          ))}
        </footer>
      </article>
      <aside className="hidden lg:block">
        <TocSidebar items={toc} />
      </aside>
    </div>
  );
}

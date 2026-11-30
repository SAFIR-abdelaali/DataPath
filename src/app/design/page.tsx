import type { Metadata } from "next";
import { ArrowRight, BookOpen } from "lucide-react";
import { getAnimationSpec, getCurriculum } from "@/lib/content";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Badge, LevelBadge, StateBadge } from "@/components/ui/badges";
import { Card, CardTitle } from "@/components/ui/card";
import { Callout, EmptyState } from "@/components/ui/feedback";
import { RatingBar, SkillNode } from "@/components/ui/gamification";
import { CodeBlock } from "@/components/ui/code-block";
import { TrackMotif } from "@/components/track/motif";
import { AnimationMount } from "@/animations/runtime/animation-mount";
import { showcaseSpecs } from "@/animations/showcase-specs";
import { ChartDemos, MotionDemos, OverlayDemos, ProgressDemos } from "./demos";

export const metadata: Metadata = {
  title: "Design system",
  description: "DataPath tokens, components, charts, motion and concept animations.",
  robots: { index: false },
};

const SWATCHES: [string, string[]][] = [
  ["Surfaces", ["surface-0", "surface-1", "surface-2", "surface-3"]],
  ["Ink", ["ink-primary", "ink-secondary", "ink-muted"]],
  ["Accents", ["accent", "track-ds", "track-de", "track-fnd"]],
  ["Status", ["good", "warning", "serious", "critical"]],
  [
    "Chart series",
    ["series-1", "series-2", "series-3", "series-4", "series-5", "series-6", "series-7", "series-8"],
  ],
  ["Sequential", ["seq-0", "seq-1", "seq-2", "seq-3", "seq-4"]],
];

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="border-line border-t pt-2 pb-8">
      <h2 id={`${id}-h`}>{title}</h2>
      {children}
    </section>
  );
}

const SECTIONS = [
  "Color",
  "Type",
  "Buttons",
  "Badges",
  "Cards",
  "Overlays",
  "Progress",
  "Feedback",
  "Data",
  "Motion",
  "Animations",
];

// shown live here; each storyboard sits in its module once that module is written
const CONCEPT_PREVIEWS = ["pipeline-stages", "join-row-matcher", "shuffle-partition-diagram"];

export default function DesignPage() {
  const { animations } = getCurriculum();
  const engines = [...new Set(animations.map((a) => a.engine))].map((engine) => ({
    engine,
    total: animations.filter((a) => a.engine === engine).length,
    built: animations.filter((a) => a.engine === engine && a.status === "built").length,
  }));
  return (
    <>
      <PageHeader eyebrow="Internal" title="Design system">
        The &quot;data observatory&quot; system: deep ink, one lime accent, plot-grid motifs. Switch themes
        with the toggle in the header. Rationale and measurements live in DESIGN.md.
      </PageHeader>
      <nav aria-label="Sections" className="mb-4">
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {SECTIONS.map((s) => (
            <li key={s}>
              <a
                href={`#${s.toLowerCase()}`}
                className="border-line text-ink-secondary rounded-full border px-3 py-1 text-xs no-underline"
              >
                {s}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <Section id="color" title="Color">
        <div className="grid gap-4">
          {SWATCHES.map(([name, tokens]) => (
            <div key={name}>
              <p className="text-ink-muted m-0 mb-1 font-mono text-xs tracking-widest uppercase">{name}</p>
              <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2 p-0">
                {tokens.map((t) => (
                  <li key={t} className="border-line overflow-hidden rounded-md border">
                    <div className="h-12" style={{ background: `var(--${t})` }} />
                    <p className="text-ink-secondary m-0 px-2 py-1 font-mono text-[11px]">{t}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section id="type" title="Type">
        <p className="font-display m-0 text-4xl font-bold">Bricolage Grotesque for headings</p>
        <p className="m-0 text-lg">IBM Plex Sans for reading and interface text at comfortable measure.</p>
        <p className="text-ink-secondary m-0 font-mono text-sm">
          IBM Plex Mono for ids and figures: 0123456789
        </p>
      </Section>

      <Section id="buttons" title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>
            Primary <ArrowRight size={16} aria-hidden />
          </Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="ds">Data Scientist</Button>
          <Button variant="de">Data Engineer</Button>
          <Button disabled>Disabled</Button>
          <Button size="sm" variant="secondary">
            Small
          </Button>
          <Button size="lg">Large</Button>
        </div>
      </Section>

      <Section id="badges" title="Badges and levels">
        <div className="flex flex-wrap items-center gap-3">
          <Badge>Badge</Badge>
          {[0, 1, 2, 3, 4].map((l) => (
            <LevelBadge key={l} level={l} />
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-3">
          {(["planned", "locked", "available", "in_progress", "completed"] as const).map((s) => (
            <StateBadge key={s} state={s} />
          ))}
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {(["planned", "locked", "available", "in_progress", "completed"] as const).map((s) => (
            <SkillNode key={s} href="#badges" title="Skill node" level={2} track="ds" state={s} />
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-5">
          <RatingBar value={4} label="Example rating" />
          <RatingBar value={2} label="Second example rating" />
        </div>
      </Section>

      <Section id="cards" title="Cards and track motifs">
        <div className="grid gap-4 md:grid-cols-3">
          {(
            [
              ["fnd", "foundations", "Foundations"],
              ["ds", "data-scientist", "Data Scientist"],
              ["de", "data-engineer", "Data Engineer"],
            ] as const
          ).map(([accent, track, name]) => (
            <Card key={accent} accent={accent} grid>
              <TrackMotif track={track} />
              <CardTitle>{name}</CardTitle>
              <p className="text-ink-secondary m-0 text-sm">
                Identity accent and motif. Never used to encode data.
              </p>
            </Card>
          ))}
        </div>
      </Section>

      <Section id="overlays" title="Tabs, tooltips, dialogs, toasts">
        <OverlayDemos />
        <p className="text-ink-muted text-sm">
          The command palette opens with Ctrl K (⌘K on Mac) or the search button.
        </p>
      </Section>

      <Section id="progress" title="Progress and celebration">
        <ProgressDemos />
      </Section>

      <Section id="feedback" title="Callouts, tables, code, empty states">
        <div className="grid gap-x-6 lg:grid-cols-2">
          <div>
            <Callout kind="note">Context that helps.</Callout>
            <Callout kind="tip">A shortcut worth knowing.</Callout>
            <Callout kind="warning">A mistake interviewers listen for.</Callout>
            <Callout kind="definition">The precise meaning of a term.</Callout>
          </div>
          <div className="grid content-start gap-4">
            <CodeBlock
              label="schema"
              code={"orders(order_id, customer_id, amount)\ncustomers(customer_id, name)"}
            />
            <div className="overflow-x-auto">
              <table className="m-0 w-full">
                <thead>
                  <tr>
                    <th scope="col">Model</th>
                    <th scope="col">Boundary</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Logistic regression</th>
                    <td>Linear</td>
                  </tr>
                  <tr>
                    <th scope="row">k-nearest neighbors</th>
                    <td>Local, irregular</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <EmptyState icon={BookOpen} title="Nothing here yet">
              Empty states say what to do next.
            </EmptyState>
          </div>
        </div>
      </Section>

      <Section id="data" title="Charts">
        <ChartDemos />
      </Section>

      <Section id="motion" title="Motion">
        <MotionDemos />
      </Section>

      <Section id="animations" title="Concept animations">
        <div className="overflow-x-auto">
          <table className="m-0 w-full max-w-xl">
            <caption className="text-ink-muted text-left text-xs">
              Animations by engine: built now, of all those in the curriculum
            </caption>
            <thead>
              <tr>
                <th scope="col">Engine</th>
                <th scope="col">Built</th>
                <th scope="col">Planned in total</th>
              </tr>
            </thead>
            <tbody>
              {engines
                .sort((a, b) => b.built - a.built)
                .map((e) => (
                  <tr key={e.engine}>
                    <th scope="row" className="font-mono font-normal">
                      {e.engine}
                    </th>
                    <td>{e.built}</td>
                    <td>{e.total}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        {CONCEPT_PREVIEWS.map((id) => showcaseSpecs[id] ?? getAnimationSpec(id)).map(
          (spec) => spec && <AnimationMount key={spec.id} spec={spec} fallback={null} />,
        )}
      </Section>
    </>
  );
}

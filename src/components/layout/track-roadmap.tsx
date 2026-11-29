import { getModule, getModulesByTrack, getTrack } from "@/lib/content";
import { getPublishedIds, toNode } from "@/lib/content/nodes";
import type { TrackIdT } from "@/lib/content/paths";
import { SkillTree } from "@/components/track/skill-tree";
import { TrackMotif } from "@/components/track/motif";
import { cn } from "@/lib/utils";

const TONE = { foundations: "fnd", "data-scientist": "ds", "data-engineer": "de" } as const;

export function TrackRoadmap({ trackId }: { trackId: TrackIdT }) {
  const track = getTrack(trackId);
  if (!track) return null;
  const modules = getModulesByTrack(trackId).map(toNode);
  const own = new Set(modules.map((m) => m.id));
  const external = Object.fromEntries(
    modules
      .flatMap((m) => m.prerequisites)
      .filter((id) => !own.has(id))
      .map((id) => [id, `${getModule(id)?.title ?? id} (Foundations)`]),
  );
  const tone = TONE[trackId];
  return (
    <>
      <header className="mb-6 grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_16rem]">
        <div>
          <p
            className={cn(
              "m-0 font-mono text-xs tracking-widest uppercase",
              { fnd: "text-fnd", ds: "text-ds", de: "text-de" }[tone],
            )}
          >
            {trackId === "foundations" ? "Shared by both tracks" : "Career track"}
          </p>
          <h1 className="mt-1 mb-2">{track.title}</h1>
          <p className="text-ink m-0 text-lg">{track.tagline}</p>
          <p className="text-ink-secondary max-w-[64ch]">{track.description}</p>
        </div>
        <TrackMotif track={trackId} className="hidden md:block" />
      </header>
      <SkillTree
        modules={modules}
        levels={track.levels.map(({ level, name, description }) => ({ level, name, description }))}
        areas={track.areas.map(({ id, title }) => ({ id, title }))}
        published={getPublishedIds()}
        external={external}
        tone={tone}
        trackTitle={track.title}
      />
    </>
  );
}

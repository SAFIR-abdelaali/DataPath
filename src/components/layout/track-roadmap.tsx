import Link from "next/link";
import { getModulesByTrack, getTrack, moduleHref } from "@/lib/content";
import type { TrackIdT } from "@/lib/content/paths";

export function TrackRoadmap({ trackId }: { trackId: TrackIdT }) {
  const track = getTrack(trackId);
  if (!track) return null;
  const modules = getModulesByTrack(trackId);
  return (
    <>
      <h1>{track.title}</h1>
      <p>{track.tagline}</p>
      <p className="muted">{track.description}</p>
      {track.levels.map((lvl) => {
        const atLevel = modules.filter((m) => m.level === lvl.level);
        if (!atLevel.length) return null;
        return (
          <section key={lvl.level} aria-labelledby={`level-${lvl.level}`}>
            <h2 id={`level-${lvl.level}`}>
              Level {lvl.level}: {lvl.name}
            </h2>
            <p className="muted">{lvl.description}</p>
            {track.areas.map((area) => {
              const inArea = atLevel.filter((m) => m.area === area.id);
              if (!inArea.length) return null;
              return (
                <div key={area.id}>
                  <h3>{area.title}</h3>
                  <ul>
                    {inArea.map((m) => (
                      <li key={m.id}>
                        <Link href={moduleHref(m)}>{m.title}</Link>{" "}
                        <span className="badge">{m.status === "planned" ? "coming soon" : m.status}</span>
                        <span className="muted"> · {m.summary}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </section>
        );
      })}
    </>
  );
}

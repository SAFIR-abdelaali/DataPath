// Pure URL helpers (safe on client and server).
export const TRACK_IDS = ["foundations", "data-scientist", "data-engineer"] as const;
export type TrackIdT = (typeof TRACK_IDS)[number];

const PREFIX: Record<TrackIdT, string> = {
  foundations: "fnd",
  "data-scientist": "ds",
  "data-engineer": "de",
};

export const isTrackId = (s: string): s is TrackIdT => (TRACK_IDS as readonly string[]).includes(s);

/** `/data-scientist/level-2/ml.gradient-boosting` for module id `ds.ml.gradient-boosting`. */
export function moduleHref(m: { id: string; track: TrackIdT; level: number }): string {
  return `/${m.track}/level-${m.level}/${m.id.split(".").slice(1).join(".")}`;
}

export function trackHref(track: TrackIdT): string {
  return track === "foundations" ? "/foundations" : `/tracks/${track}`;
}

/** Inverse of moduleHref's params. Returns undefined for malformed params. */
export function parseModuleParams(p: { track: string; level: string; module: string }) {
  if (!isTrackId(p.track)) return undefined;
  const m = /^level-([0-4])$/.exec(p.level);
  if (!m) return undefined;
  return {
    track: p.track,
    level: Number(m[1]),
    moduleId: `${PREFIX[p.track]}.${decodeURIComponent(p.module)}`,
  };
}

import "server-only";
import { getAllModules, getModulesByTrack, isAuthored, moduleHref } from "./index";
import type { TrackIdT } from "./paths";
import type { ModuleNode } from "@/lib/progress/derive";
import type { CurriculumModule } from "@content/schema";

/** The small, serializable shape of a module that client views need. */
export const toNode = (m: CurriculumModule): ModuleNode => ({
  id: m.id,
  title: m.title,
  track: m.track,
  area: m.area,
  level: m.level,
  href: moduleHref(m),
  published: isAuthored(m),
  prerequisites: m.prerequisites,
});

export const getNodes = (track?: TrackIdT) =>
  (track ? getModulesByTrack(track) : getAllModules()).map(toNode);
export const getPublishedIds = () =>
  getAllModules()
    .filter(isAuthored)
    .map((m) => m.id);

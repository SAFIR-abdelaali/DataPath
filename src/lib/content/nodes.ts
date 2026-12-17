import "server-only";
import { getPlace, isAuthored, moduleHref } from "./index";
import type { ModuleNode } from "./node-types";
import type { CurriculumModule } from "@content/schema";

export const toNode = (m: CurriculumModule): ModuleNode => ({
  id: m.id,
  title: m.title,
  track: m.track,
  area: m.area,
  step: getPlace(m).step,
  href: moduleHref(m),
  published: isAuthored(m),
  prerequisites: m.prerequisites,
});

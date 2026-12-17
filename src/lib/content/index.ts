import "server-only";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import {
  Curriculum,
  ModuleContent,
  LessonFrontmatter,
  Mcq,
  ModelProfile,
  CaseStudy,
  Source,
  type CurriculumModule,
} from "@content/schema";
import type { TrackIdT } from "./paths";

const ROOT = join(process.cwd(), "content");

function readJson<T extends z.ZodTypeAny>(schema: T, ...parts: string[]): z.infer<T> {
  const path = join(ROOT, ...parts);
  const parsed = schema.safeParse(JSON.parse(readFileSync(path, "utf8")));
  if (!parsed.success) {
    // The validator should have caught this in CI; fail the build loudly if not.
    throw new Error(
      `Invalid content in ${path}: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`,
    );
  }
  return parsed.data;
}

function memo<T>(fn: () => T): () => T {
  let cached: T | undefined;
  return () => (cached ??= fn());
}
function memoBy<A extends string, T>(fn: (a: A) => T): (a: A) => T {
  const cache = new Map<A, T>();
  return (a) => {
    if (!cache.has(a)) cache.set(a, fn(a));
    return cache.get(a)!;
  };
}

// ---------- curriculum ----------
export const getCurriculum = memo(() => readJson(Curriculum, "curriculum.json"));
export const getTracks = () => getCurriculum().tracks;
export const getTrack = (id: TrackIdT) => getTracks().find((t) => t.id === id);
export const getAllModules = () => getCurriculum().modules;
const moduleIndex = memo(() => new Map(getAllModules().map((m) => [m.id, m])));
export const getModule = (id: string): CurriculumModule | undefined => moduleIndex().get(id);
export const getModulesByTrack = (track: TrackIdT) => getAllModules().filter((m) => m.track === track);
export const isAuthored = (m: CurriculumModule) => m.status !== "planned";

/** Where a module sits in its track's path: its chapter and its step number, both from 1. */
export function getPlace(m: CurriculumModule) {
  const chapters = getTrack(m.track)!.chapters;
  const index = chapters.findIndex((c) => c.modules.includes(m.id));
  return {
    chapter: chapters[index]!,
    number: index + 1,
    step: getModulesByTrack(m.track).findIndex((x) => x.id === m.id) + 1,
    steps: getModulesByTrack(m.track).length,
  };
}

// ---------- module content ----------
export const getModuleContent = memoBy((id: string) =>
  existsSync(join(ROOT, "modules", id, "module.json"))
    ? readJson(ModuleContent, "modules", id, "module.json")
    : undefined,
);

/** The storyboard of an animation whose module is written. */
export function getAnimationSpec(id: string) {
  const owner = getAllModules().find((m) => isAuthored(m) && m.animations.includes(id));
  return owner ? getModuleContent(owner.id)?.animations.find((a) => a.id === id) : undefined;
}
export const getLesson = memoBy((id: string) => {
  const path = join(ROOT, "modules", id, "lesson.mdx");
  if (!existsSync(path)) return undefined;
  const { data, content } = matter(readFileSync(path, "utf8"));
  return { frontmatter: LessonFrontmatter.parse(data), body: content };
});

export const getMcqs = memoBy((id: string) =>
  existsSync(join(ROOT, "modules", id, "mcqs.json"))
    ? readJson(z.array(Mcq), "modules", id, "mcqs.json")
    : [],
);

export const getAllMcqs = memo(() =>
  getAllModules()
    .filter(isAuthored)
    .flatMap((m) => getMcqs(m.id)),
);

// ---------- models ----------
export const getAllModelProfiles = memo(() => {
  const dir = join(ROOT, "models");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => readJson(ModelProfile, "models", f));
});
const modelIndex = memo(() => new Map(getAllModelProfiles().map((m) => [m.id, m])));
export const getModelProfile = (id: string) => modelIndex().get(id);

// ---------- cases ----------
export const getAllCases = memo(() => {
  const dir = join(ROOT, "cases");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => readJson(CaseStudy, "cases", f));
});
export const getCase = (id: string) => getAllCases().find((c) => c.id === id);
export const getCasesForModule = (moduleId: string) =>
  getAllCases().filter((c) => c.moduleIds.includes(moduleId));

// ---------- sources ----------
export const getSources = memo(() => readJson(z.array(Source), "sources.json"));
const sourceIndex = memo(() => new Map(getSources().map((s) => [s.id, s])));
export const getSource = (id: string) => sourceIndex().get(id);

// ---------- stats ----------
export function getContentStats() {
  const modules = getAllModules();
  return {
    modules: modules.length,
    authored: modules.filter(isAuthored).length,
    mcqs: getAllMcqs().length,
    models: getAllModelProfiles().length,
    cases: getAllCases().length,
    animations: getCurriculum().animations.length,
  };
}

export { moduleHref, trackHref, parseModuleParams, TRACK_IDS } from "./paths";

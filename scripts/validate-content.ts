/**
 * Validates all DataPath content against content/schema.ts and the cross-file rules in CONTENT_SPEC.md §5.
 * Usage: npm run validate:content [-- --links]
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import type { ZodTypeAny, z } from "zod";
import {
  Curriculum,
  Source,
  ModuleContent,
  LessonFrontmatter,
  Mcq,
  ModelProfile,
  CaseStudy,
  Flashcard,
} from "../content/schema";
import { mathProblems, strings } from "./check-math";

const ROOT = join(import.meta.dirname, "..", "content");
const CHECK_LINKS = process.argv.includes("--links");
const errors: string[] = [];
const warnings: string[] = [];
const err = (m: string) => errors.push(m);
const warn = (m: string) => warnings.push(m);

const readJson = (p: string): unknown => {
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch (e) {
    err(`${rel(p)}: invalid JSON (${(e as Error).message})`);
    return undefined;
  }
};
const rel = (p: string) => p.replace(ROOT, "content").replace(/\\/g, "/");
function parse<S extends ZodTypeAny>(schema: S, data: unknown, where: string): z.infer<S> | undefined {
  if (data === undefined) return undefined;
  const r = schema.safeParse(data);
  if (!r.success) {
    for (const i of r.error.issues) err(`${where}: ${i.path.join(".") || "(root)"}: ${i.message}`);
    return undefined;
  }
  return r.data;
}
const listDirs = (p: string) =>
  existsSync(p)
    ? readdirSync(p, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
    : [];
const listJson = (p: string) => (existsSync(p) ? readdirSync(p).filter((f) => f.endsWith(".json")) : []);

// ---------- curriculum + graph ----------
const curriculum = parse(Curriculum, readJson(join(ROOT, "curriculum.json")), "curriculum.json");
if (!curriculum) {
  report();
  process.exit(1);
}
const modules = new Map(curriculum.modules.map((m) => [m.id, m]));
const animOwner = new Map(curriculum.animations.map((a) => [a.id, a.moduleId]));
{
  const state = new Map<string, number>();
  const visit = (id: string, path: string[]) => {
    if (state.get(id) === 2) return;
    if (state.get(id) === 1) {
      err(`prerequisite cycle: ${[...path, id].join(" -> ")}`);
      return;
    }
    state.set(id, 1);
    for (const p of modules.get(id)?.prerequisites ?? []) visit(p, [...path, id]);
    state.set(id, 2);
  };
  for (const m of modules.values()) {
    for (const p of m.prerequisites) {
      const pm = modules.get(p);
      if (!pm) {
        err(`${m.id}: unknown prerequisite ${p}`);
        continue;
      }
      if (pm.level > m.level) err(`${m.id}: prerequisite ${p} has a higher level`);
      if (pm.track !== m.track && pm.track !== "foundations") err(`${m.id}: cross-track prerequisite ${p}`);
    }
    visit(m.id, []);
  }
}

// ---------- sources ----------
const sources = new Map<string, z.infer<typeof Source>>();
for (const [i, s] of ((readJson(join(ROOT, "sources.json")) as unknown[]) ?? []).entries()) {
  const v = parse(Source, s, `sources.json[${i}]`);
  if (v) {
    if (sources.has(v.id)) err(`duplicate source ${v.id}`);
    sources.set(v.id, v);
  }
}
const checkRefs = (refs: string[], where: string) => {
  for (const r of refs) {
    const s = sources.get(r);
    if (!s) err(`${where}: unknown source ${r}`);
    else if (s.usage === "topics-only") err(`${where}: ${r} is topics-only and may not back content`);
  }
};
const urls = new Map<string, string>(); // url -> where
for (const s of sources.values()) urls.set(s.url, `source ${s.id}`);

// ---------- model profiles ----------
const models = new Map<string, z.infer<typeof ModelProfile>>();
for (const f of listJson(join(ROOT, "models"))) {
  const p = join(ROOT, "models", f);
  const v = parse(ModelProfile, readJson(p), rel(p));
  if (!v) continue;
  if (`${v.id}.json` !== f) err(`${rel(p)}: file name must be ${v.id}.json`);
  if (!modules.has(v.moduleId)) err(`${rel(p)}: unknown module ${v.moduleId}`);
  else if (!modules.get(v.moduleId)!.models.includes(v.id))
    err(`${rel(p)}: module ${v.moduleId} does not list model ${v.id}`);
  checkRefs(v.sourceRefs, rel(p));
  models.set(v.id, v);
}
const allPlannedModels = new Set(curriculum.modules.flatMap((m) => m.models));
for (const v of models.values())
  for (const c of v.comparesWith) {
    if (!allPlannedModels.has(c.modelId)) err(`model ${v.id}: comparesWith unknown model ${c.modelId}`);
    else if (!models.has(c.modelId))
      warn(`model ${v.id}: comparesWith ${c.modelId}, which has no profile yet`);
  }

// ---------- modules ----------
type McqT = z.infer<typeof Mcq>;
const allMcqs: McqT[] = [];
const authored = new Set(listDirs(join(ROOT, "modules")));
for (const id of authored) {
  const dir = join(ROOT, "modules", id);
  const m = modules.get(id);
  if (!m) {
    err(`content/modules/${id}: not in curriculum`);
    continue;
  }

  const content = parse(ModuleContent, readJson(join(dir, "module.json")), `${id}/module.json`);
  if (content) {
    if (content.moduleId !== id) err(`${id}/module.json: moduleId mismatch`);
    checkRefs(content.sources, `${id}/module.json sources`);
    for (const r of content.furtherReading) {
      checkRefs([r.sourceId], `${id} furtherReading`);
      urls.set(r.url, `${id} furtherReading`);
    }
    const specIds = content.animations.map((a) => a.id).sort();
    const listed = [...m.animations].sort();
    for (const a of listed) if (!specIds.includes(a)) err(`${id}: missing AnimationSpec for ${a}`);
    for (const a of specIds)
      if (!listed.includes(a))
        err(`${id}: AnimationSpec ${a} is not listed for this module in the curriculum`);
    const terms = content.definitions.map((d) => d.term.toLowerCase());
    if (new Set(terms).size !== terms.length) err(`${id}: duplicate definition terms`);
    if (m.title.startsWith("Choosing") && content.comparisons.length === 0)
      err(`${id}: "Choosing" modules need comparisons[]`);
    if (content.status === "published" && content.needsReview.length)
      err(`${id}: published with open needsReview`);
    for (const mid of m.models) if (!models.has(mid)) err(`${id}: model profile ${mid}.json missing`);
  }

  // lesson
  const lessonPath = join(dir, "lesson.mdx");
  if (!existsSync(lessonPath)) err(`${id}: lesson.mdx missing`);
  else {
    const { data, content: body } = matter(readFileSync(lessonPath, "utf8"));
    parse(LessonFrontmatter, data, `${id}/lesson.mdx frontmatter`);
    const embedded = [...body.matchAll(/<Animation\s+id="([^"]+)"/g)].map((x) => x[1]!);
    for (const a of m.animations)
      if (!embedded.includes(a)) err(`${id}/lesson.mdx: does not embed <Animation id="${a}" />`);
    for (const a of embedded) if (!animOwner.has(a)) err(`${id}/lesson.mdx: unknown animation ${a}`);
    const words = body.split(/\s+/).filter(Boolean).length;
    if (words < 800) warn(`${id}/lesson.mdx: only ${words} words (target 1,500+ for depth)`);
    for (const x of body.matchAll(/<ModelCompare\s+ids=\{\[([^\]]*)\]\}/g))
      for (const mid of x[1]!
        .split(",")
        .map((s) => s.trim().replace(/"/g, ""))
        .filter(Boolean))
        if (!allPlannedModels.has(mid)) err(`${id}/lesson.mdx: ModelCompare unknown model ${mid}`);
    for (const x of body.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)) urls.set(x[1]!, `${id}/lesson.mdx`);
  }

  // mcqs
  const raw = readJson(join(dir, "mcqs.json"));
  const qs = Array.isArray(raw)
    ? (raw.map((q, i) => parse(Mcq, q, `${id}/mcqs.json[${i}]`)).filter(Boolean) as McqT[])
    : [];
  if (!Array.isArray(raw)) err(`${id}: mcqs.json must be an array`);
  if (qs.length < 8) err(`${id}: ${qs.length} MCQs, need 8+`);
  for (const q of qs) {
    if (q.moduleId !== id || !q.id.startsWith(`${id}.q`)) err(`${q.id}: id/moduleId must match ${id}`);
    checkRefs(q.sourceRefs, q.id);
    const wrong = q.options.filter((o) => !o.isCorrect).map((o) => o.explanation.trim().toLowerCase());
    if (new Set(wrong).size !== wrong.length) err(`${q.id}: wrong-option explanations must differ`);
    if (content?.status === "published" && q.needsReview.length)
      err(`${q.id}: published with open needsReview`);
  }
  allMcqs.push(...qs);

  // flashcards (optional)
  const fcPath = join(dir, "flashcards.json");
  if (existsSync(fcPath))
    for (const [i, f] of ((readJson(fcPath) as unknown[]) ?? []).entries()) {
      const v = parse(Flashcard, f, `${id}/flashcards.json[${i}]`);
      if (v) checkRefs(v.sourceRefs, v.id);
    }
}
for (const m of modules.values())
  if (m.status !== "planned" && !authored.has(m.id)) err(`${m.id}: status ${m.status} but no content folder`);

// ---------- math: every markdown string must have well-formed $…$ ----------
{
  const files: string[] = [];
  const walk = (d: string) => {
    if (!existsSync(d)) return;
    for (const e of readdirSync(d, { withFileTypes: true }))
      if (e.isDirectory()) walk(join(d, e.name));
      else if (/.(json|mdx)$/.test(e.name)) files.push(join(d, e.name));
  };
  for (const d of ["modules", "cases", "models"]) walk(join(ROOT, d));
  for (const f of files) {
    const texts: [string, string][] = f.endsWith(".mdx")
      ? [["", matter(readFileSync(f, "utf8")).content]]
      : [...strings(readJson(f))];
    for (const [where, text] of texts) for (const p of mathProblems(text)) err(`${rel(f)}${where}: ${p}`);
  }
}

// duplicate MCQ ids and near-duplicate stems
{
  const ids = new Set<string>();
  for (const q of allMcqs) {
    if (ids.has(q.id)) err(`duplicate MCQ id ${q.id}`);
    ids.add(q.id);
  }
  const norm = (s: string) =>
    new Set(
      s
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length > 2),
    );
  const sets = allMcqs.map((q) => ({ id: q.id, t: norm(q.stem) }));
  for (let i = 0; i < sets.length; i++)
    for (let j = i + 1; j < sets.length; j++) {
      const si = sets[i]!,
        sj = sets[j]!;
      const a = si.t,
        b = sj.t;
      const inter = [...a].filter((w) => b.has(w)).length;
      const jac = inter / (a.size + b.size - inter || 1);
      if (jac >= 0.9) err(`near-duplicate stems: ${si.id} ~ ${sj.id} (${jac.toFixed(2)})`);
    }
}

// ---------- cases ----------
const coveredByCase = new Set<string>();
for (const f of listJson(join(ROOT, "cases"))) {
  const p = join(ROOT, "cases", f);
  const v = parse(CaseStudy, readJson(p), rel(p));
  if (!v) continue;
  for (const mid of v.moduleIds) {
    if (!modules.has(mid)) err(`${rel(p)}: unknown module ${mid}`);
    coveredByCase.add(mid);
  }
  checkRefs(v.sourceRefs, rel(p));
}
for (const m of modules.values())
  if (m.caseStudy && m.status !== "planned" && !coveredByCase.has(m.id))
    warn(`${m.id}: level ${m.level} module has no case study yet`);

// ---------- links ----------
if (CHECK_LINKS) {
  console.log(`checking ${urls.size} links...`);
  for (const [url, where] of urls) {
    try {
      const r = await fetch(url, {
        redirect: "follow",
        headers: { "user-agent": "Mozilla/5.0 (DataPath link check)" },
        signal: AbortSignal.timeout(20000),
      });
      if ([401, 403, 406, 429].includes(r.status)) warn(`${where}: ${url} -> ${r.status} (bot-blocked?)`);
      else if (r.status >= 400) err(`${where}: broken link ${url} -> ${r.status}`);
    } catch (e) {
      warn(`${where}: ${url} unreachable (${(e as Error).message})`);
    }
  }
}

report();
process.exit(errors.length ? 1 : 0);

function report() {
  const drafted = curriculum ? curriculum.modules.filter((m) => m.status !== "planned").length : 0;
  for (const w of warnings) console.log(`warn  ${w}`);
  for (const e of errors) console.log(`ERROR ${e}`);
  console.log(
    `\n${curriculum?.modules.length ?? 0} modules (${drafted} authored), ${allMcqs.length} MCQs, ${models.size} model profiles, ${sources.size} sources`,
  );
  console.log(
    errors.length
      ? `FAILED: ${errors.length} error(s), ${warnings.length} warning(s)`
      : `OK with ${warnings.length} warning(s)`,
  );
}

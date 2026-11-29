import {
  getAllModelProfiles,
  getAllModules,
  getModule,
  getModuleContent,
  isAuthored,
  moduleHref,
} from "@/lib/content";
import type { SearchDoc } from "@/lib/search";

export const dynamic = "force-static";

/** Built once at build time; the /search page loads it into Orama in the browser. */
export function GET() {
  const docs: SearchDoc[] = [];
  for (const m of getAllModules()) {
    docs.push({
      id: m.id,
      kind: "module",
      title: m.title,
      body: `${m.summary} ${m.objectives.join(" ")}`,
      href: moduleHref(m),
    });
    if (!isAuthored(m)) continue;
    for (const d of getModuleContent(m.id)?.definitions ?? [])
      docs.push({
        id: `${m.id}#${d.term}`,
        kind: "definition",
        title: d.term,
        body: d.plain,
        href: `${moduleHref(m)}#definitions`,
      });
  }
  for (const p of getAllModelProfiles()) {
    const m = getModule(p.moduleId);
    if (m)
      docs.push({
        id: `model:${p.id}`,
        kind: "model",
        title: p.name,
        body: `${p.oneLiner} ${p.aliases.join(" ")}`,
        href: moduleHref(m),
      });
  }
  return Response.json(docs);
}

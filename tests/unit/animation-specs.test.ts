import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { AnimationSpec, Curriculum, ModuleContent } from "@content/schema";
import { showcaseSpecs } from "@/animations/showcase-specs";
import { sceneLoaders } from "@/animations/registry";

const content = join(process.cwd(), "content");
const read = (...p: string[]) => JSON.parse(readFileSync(join(content, ...p), "utf8")) as unknown;
const curriculum = Curriculum.parse(read("curriculum.json"));

const authored = new Map(
  curriculum.modules
    .filter((m) => existsSync(join(content, "modules", m.id, "module.json")))
    .flatMap((m) => ModuleContent.parse(read("modules", m.id, "module.json")).animations)
    .map((a) => [a.id, a]),
);

describe("animation specs", () => {
  it("gives every built scene exactly one storyboard", () => {
    for (const id of Object.keys(sceneLoaders)) {
      const places = Number(authored.has(id)) + Number(id in showcaseSpecs);
      expect(places, `${id} needs a spec in module.json or showcase-specs, not both`).toBe(1);
    }
  });
  it("keeps showcase specs valid and tied to curriculum animations", () => {
    for (const [id, spec] of Object.entries(showcaseSpecs)) {
      expect(AnimationSpec.parse(spec).id).toBe(id);
      expect(curriculum.animations.some((a) => a.id === id)).toBe(true);
      expect(sceneLoaders[id], `${id} has a spec but no scene`).toBeDefined();
    }
  });
});

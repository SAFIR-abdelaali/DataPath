// Storyboards for animations that are built before their module is written. Every built
// animation currently belongs to a written module, so the map is empty. A spec added here moves
// into module.json once that module is authored; tests/unit/animation-specs.test.ts enforces this.
import type { AnimationSpec } from "@content/schema";

export const showcaseSpecs: Record<string, AnimationSpec> = {};

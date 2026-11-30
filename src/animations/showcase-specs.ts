// Storyboards for animations that are built before their module is written (the five concept
// animations named in the design brief). When a module is authored, move its spec into that
// module's module.json and delete it here; tests/unit/animation-specs.test.ts enforces this.
import type { AnimationSpec } from "@content/schema";

export const showcaseSpecs: Record<string, AnimationSpec> = {
  "shuffle-partition-diagram": {
    id: "shuffle-partition-diagram",
    title: "What a shuffle moves",
    teaches:
      "Grouping by key forces records with the same key onto the same partition, which moves data across the network and can skew.",
    controls: [
      "Slider: output partitions",
      "Slider: share of records with one hot key",
      "Toggle: map-side combine",
      "Button: run the shuffle",
    ],
    frames: [
      "Input partitions hold records with mixed keys.",
      "Each record is assigned to an output partition by hashing its key.",
      "Records cross to their output partitions; the amount moved is counted.",
      "With a hot key, one output partition receives far more than the others and finishes last.",
      "A map-side combine pre-aggregates per input partition, so far fewer records cross the network.",
    ],
    takeaway: "Shuffles cost network and disk; skewed keys make one task the bottleneck.",
    reducedMotion:
      "A static before-and-after view with records per output partition and the number of records moved.",
  },
};

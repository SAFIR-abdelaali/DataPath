// Storyboards for animations that are built before their module is written (the five concept
// animations named in the design brief). When a module is authored, move its spec into that
// module's module.json and delete it here; tests/unit/animation-specs.test.ts enforces this.
import type { AnimationSpec } from "@content/schema";

export const showcaseSpecs: Record<string, AnimationSpec> = {
  "pipeline-stages": {
    id: "pipeline-stages",
    title: "Data moving through a pipeline",
    teaches: "A pipeline is a chain of stages, and the slowest stage sets the pace for everything upstream.",
    controls: [
      "Play or pause",
      "Slider: arrival rate",
      "Slider: transform capacity",
      "Toggle: inject bad records",
    ],
    frames: [
      "Records enter at the source and travel through ingest, transform, load and serve.",
      "While the transform stage is faster than the arrival rate, queues stay empty.",
      "When arrivals exceed transform capacity, a queue grows in front of the transform stage and latency climbs.",
      "With bad records switched on, a validation step diverts them to a dead-letter queue instead of stopping the run.",
    ],
    takeaway: "Throughput is set by the narrowest stage; bad records need a side exit, not a crash.",
    reducedMotion:
      "A static diagram of the five stages with the current queue length, throughput and dead-letter count printed under each.",
  },
  "gradient-descent-landscape": {
    id: "gradient-descent-landscape",
    title: "Walking downhill on a loss surface",
    teaches:
      "Gradient descent steps against the gradient; the learning rate and the surface's shape decide whether it converges.",
    controls: [
      "Click the surface to choose a start",
      "Slider: learning rate",
      "Choose surface: bowl, ravine, two valleys",
      "Toggle momentum",
      "Step or run",
    ],
    frames: [
      "A contour map shows the loss; bands closer to the background color are lower.",
      "From the start point an arrow shows the negative gradient, perpendicular to the contour line.",
      "Each step moves by the learning rate times the gradient and leaves a trail.",
      "In the ravine, a large rate zig-zags across the steep direction while crawling along the shallow one.",
      "With two valleys, different starting points end in different minima.",
    ],
    takeaway: "Too small is slow, too large diverges, and on non-convex surfaces the start matters.",
    reducedMotion:
      "The full path for the chosen settings is drawn at once, with the final loss and step count.",
  },
  "bias-variance-slider": {
    id: "bias-variance-slider",
    title: "The bias-variance slider",
    teaches: "Raising model complexity lowers bias and raises variance; test error is lowest in between.",
    controls: [
      "Slider: polynomial degree",
      "Toggle: show many resampled fits",
      "Slider: noise",
      "Button: new training sample",
    ],
    frames: [
      "Noisy points are drawn around a smooth true curve.",
      "A low-degree fit misses the curve in the same way on every sample: high bias.",
      "A high-degree fit chases the noise and changes wildly between samples: high variance.",
      "A chart splits expected error into bias squared, variance and noise as the degree changes.",
    ],
    takeaway: "Expected error is bias squared plus variance plus irreducible noise.",
    reducedMotion:
      "Static fits at the chosen degree with the error decomposition chart and its minimum marked.",
  },
  "join-row-matcher": {
    id: "join-row-matcher",
    title: "Which rows survive a join?",
    teaches: "A join matches rows by key; the join type decides what happens to rows without a match.",
    controls: [
      "Choose join type: inner, left, right, full, semi, anti, cross",
      "Toggle a duplicate key",
      "Hover a result row",
    ],
    frames: [
      "Two small tables, customers and orders, sit side by side.",
      "Lines connect rows whose keys are equal.",
      "The result table is built from the matched pairs, then from unmatched rows if the join type keeps them.",
      "A duplicated key makes one customer match several orders, so rows multiply.",
      "Rows with a NULL key never match.",
    ],
    takeaway: "Output size depends on how many matches each key has, not just on table sizes.",
    reducedMotion: "The result table for the chosen join type, with each row labelled matched or unmatched.",
  },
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

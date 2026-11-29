"use client";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tooltip,
} from "@/components/ui/primitives";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Meter } from "@/components/ui/meter";
import { StreakFlame } from "@/components/ui/gamification";
import { Skeleton } from "@/components/ui/feedback";
import { LevelUp } from "@/components/ui/celebration";
import { CountUp, Lift, Reveal } from "@/components/ui/motion-extras";
import { ActivityHeatmap } from "@/components/charts/activity-heatmap";
import { TopicMastery } from "@/components/charts/topic-mastery";
import { heatmap, dayFromNumber, dayNumber, type ActivityLog } from "@/lib/progress/derive";
import { duration } from "@/styles/motion";
import { rng } from "@/animations/lib/data";

export function OverlayDemos() {
  return (
    <div className="grid gap-5">
      <Tabs defaultValue="a">
        <TabsList aria-label="Example tabs">
          <TabsTrigger value="a">Intuition</TabsTrigger>
          <TabsTrigger value="b">Math</TabsTrigger>
          <TabsTrigger value="c">Pitfalls</TabsTrigger>
        </TabsList>
        <TabsContent value="a" className="text-ink-secondary pt-2 text-sm">
          Tabs switch views of the same thing.
        </TabsContent>
        <TabsContent value="b" className="text-ink-secondary pt-2 text-sm">
          Arrow keys move between them.
        </TabsContent>
        <TabsContent value="c" className="text-ink-secondary pt-2 text-sm">
          The active tab differs by surface and text weight, not only color.
        </TabsContent>
      </Tabs>
      <div className="flex flex-wrap gap-3">
        <Tooltip content="Tooltips explain, they never hide essentials.">
          <Button variant="secondary">Tooltip</Button>
        </Tooltip>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="secondary">Popover</Button>
          </PopoverTrigger>
          <PopoverContent>Popovers hold short, optional detail.</PopoverContent>
        </Popover>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="secondary">Dialog</Button>
          </DialogTrigger>
          <DialogContent title="Dialog" description="Focus is trapped here until you close it." />
        </Dialog>
        <Button variant="secondary" onClick={() => toast.success("Saved")}>
          Success toast
        </Button>
        <Button variant="secondary" onClick={() => toast.error("Something did not save")}>
          Error toast
        </Button>
      </div>
    </div>
  );
}

export function ProgressDemos() {
  const [value, setValue] = useState(62);
  const [days, setDays] = useState(4);
  const [party, setParty] = useState(false);
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-5">
        <ProgressRing value={value} label="Example progress" />
        <ProgressRing value={value} tone="ds" label="Data Scientist example" />
        <ProgressRing value={value} tone="de" label="Data Engineer example" />
        <StreakFlame days={days} />
        <StreakFlame days={0} />
      </div>
      <Meter value={value} max={100} label="Example meter" className="max-w-sm" />
      <div className="flex flex-wrap gap-3">
        <Button size="sm" variant="secondary" onClick={() => setValue((v) => (v >= 100 ? 10 : v + 15))}>
          Advance progress
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setDays((d) => d + 1)}>
          Add a streak day
        </Button>
        <Button size="sm" onClick={() => setParty(true)}>
          Level-up celebration
        </Button>
      </div>
      <LevelUp open={party} onOpenChange={setParty} level={2} trackTitle="Data Scientist" />
    </div>
  );
}

export function MotionDemos() {
  const reduced = useReducedMotion() ?? false;
  const [loaded, setLoaded] = useState(false);
  const [round, setRound] = useState(0);
  return (
    <div className="grid gap-5 md:grid-cols-3">
      <div>
        <p className="text-ink-muted text-xs">Skeleton to content</p>
        <div className="h-28">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={loaded ? "content" : "skeleton"}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : duration.fast }}
              className="grid gap-2"
            >
              {loaded ? (
                <p className="text-ink-secondary m-0 text-sm">
                  The content replaces a placeholder of the same size, so nothing jumps.
                </p>
              ) : (
                <>
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-4 w-2/3" />
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <Button size="sm" variant="secondary" onClick={() => setLoaded((l) => !l)}>
          {loaded ? "Show skeleton" : "Load content"}
        </Button>
      </div>
      <div>
        <p className="text-ink-muted text-xs">Staggered reveal and counter</p>
        <div key={round} className="grid h-28 content-start gap-1.5">
          {["Collect", "Model", "Decide"].map((s, i) => (
            <Reveal
              key={s}
              index={i * 3}
              className="border-line bg-surface-2 rounded-md border px-3 py-1 text-sm"
            >
              {s}
            </Reveal>
          ))}
        </div>
        <Button size="sm" variant="secondary" onClick={() => setRound((r) => r + 1)}>
          Replay
        </Button>
        <span className="font-display ml-3 text-2xl font-bold">
          <CountUp key={round} value={243} />
        </span>
      </div>
      <div>
        <p className="text-ink-muted text-xs">Hover physics</p>
        <Lift className="h-28">
          <div className="border-line bg-surface-2 grid h-full place-items-center rounded-lg border text-sm">
            Point at me
          </div>
        </Lift>
      </div>
    </div>
  );
}

const TODAY = "2026-11-29";
const SAMPLE_ACTIVITY: ActivityLog = (() => {
  const r = rng(11);
  const log: ActivityLog = {};
  for (let i = 0; i < 126; i++) {
    const count = r() < 0.45 ? 0 : 1 + Math.floor(r() * r() * 6);
    if (count) log[dayFromNumber(dayNumber(TODAY) - i)] = Array.from({ length: count }, (_, k) => `m${k}`);
  }
  return log;
})();
const SAMPLE_TOPICS = [
  { topic: "Regression", mastery: 0.82 },
  { topic: "Trees", mastery: 0.71 },
  { topic: "Boosting", mastery: 0.45 },
  { topic: "SVM", mastery: 0.38 },
  { topic: "Bayes", mastery: 0.64 },
  { topic: "kNN", mastery: 0.9 },
];

export function ChartDemos() {
  return (
    <div className="grid gap-6">
      <div className="border-line bg-surface-1 rounded-lg border p-4">
        <h3 className="mt-0 text-base">Activity heatmap (sample data)</h3>
        <ActivityHeatmap weeks={heatmap(SAMPLE_ACTIVITY, TODAY, 18)} />
      </div>
      <div className="border-line bg-surface-1 rounded-lg border p-4">
        <h3 className="mt-0 text-base">Weak-topic radar (sample data)</h3>
        <TopicMastery topics={SAMPLE_TOPICS} />
      </div>
    </div>
  );
}

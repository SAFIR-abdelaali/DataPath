"use client";
import { useState } from "react";
import { SceneShell, Slider, Toggle, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, Points } from "../engines/plot2d";
import { Segment, niceMax } from "../engines/distribution";
import { pairedSample, pairedT, welch } from "../lib/inference";

export default function PairedVsUnpaired({ spec }: SceneProps) {
  const [effect, setEffect] = useState(2);
  const [between, setBetween] = useState(5);
  const [within, setWithin] = useState(1);
  const [paired, setPaired] = useState(false);
  const { before, after } = pairedSample(effect, between, within, 6);
  const unpaired = welch(before, after);
  const linked = pairedT(before, after);
  const all = [...before, ...after];
  const lo = Math.floor(Math.min(...all) / 4) * 4;
  const hi = lo + niceMax(Math.max(...all) - lo);
  const p = (v: number) => (v < 0.001 ? "< 0.001" : v.toFixed(3));
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setEffect(2);
        setBetween(5);
        setWithin(1);
        setPaired(false);
      }}
      controls={
        <>
          <Slider
            label="Size of the change"
            value={effect}
            min={0}
            max={5}
            step={0.5}
            onChange={setEffect}
            format={(v) => v.toFixed(1)}
          />
          <Slider
            label="Variation between subjects"
            value={between}
            min={0.5}
            max={8}
            step={0.5}
            onChange={setBetween}
            format={(v) => v.toFixed(1)}
          />
          <Slider
            label="Variation of the change"
            value={within}
            min={0.2}
            max={4}
            step={0.2}
            onChange={setWithin}
            format={(v) => v.toFixed(1)}
          />
          <Toggle label="Analyze as paired" checked={paired} onChange={setPaired} />
        </>
      }
      readout={
        <>
          <Stat label="Unpaired t, p" value={`${unpaired.t.toFixed(2)}, ${p(unpaired.p)}`} />
          <Stat label="Paired t, p" value={`${linked.t.toFixed(2)}, ${p(linked.p)}`} />
          <p className="text-ink m-0 font-sans" aria-live="polite">
            {paired ? "Each line is one subject's change" : "The two clouds ignore who is who"}
          </p>
        </>
      }
    >
      <Plot2D
        domain={{ x: [0, 3], y: [lo, hi] }}
        height={340}
        ticks={4}
        xTicks={[1, 2]}
        yLabel="measurement (left: before, right: after)"
        ariaLabel={`Twelve subjects before and after. Unpaired p ${p(unpaired.p)}, paired p ${p(linked.p)}.`}
      >
        {paired &&
          before.map((v, i) => (
            <Segment key={i} from={[1, v]} to={[2, after[i]!]} color="var(--ink-muted)" width={1.5} />
          ))}
        <Points points={before.map((y) => ({ x: 1, y }))} />
        <Points points={after.map((y) => ({ x: 2, y }))} color="var(--series-2)" />
      </Plot2D>
    </SceneShell>
  );
}

"use client";
import { useState } from "react";
import { SceneShell, Slider, Toggle, Stat, ScrollCanvas, type SceneProps } from "../runtime/scene-shell";
import { Lane, StageBox, Stream } from "../engines/flow";
import { market } from "../lib/inference";

export default function MarketplaceSpillover({ spec }: SceneProps) {
  const [boost, setBoost] = useState(0.2);
  const [capacity, setCapacity] = useState(100);
  const [share, setShare] = useState(0.5);
  const [launch, setLaunch] = useState(false);
  const m = market(boost, capacity, launch ? 0.999999 : share);
  const full = market(boost, capacity, share);
  const pool = { x: 300, y: 100 };
  const t = { x: 80, y: 50 };
  const c = { x: 80, y: 150 };
  const out = { x: 500, y: 100 };
  const served = m.servedT + (launch ? 0 : m.servedC);
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setBoost(0.2);
        setCapacity(100);
        setShare(0.5);
        setLaunch(false);
      }}
      controls={
        <>
          <Slider
            label="Demand boost from the treatment"
            value={boost}
            min={0}
            max={1}
            step={0.05}
            onChange={setBoost}
            format={(v) => `${Math.round(v * 100)}%`}
          />
          <Slider
            label="Supply capacity (orders)"
            value={capacity}
            min={50}
            max={200}
            step={5}
            onChange={setCapacity}
          />
          <Slider
            label="Share of customers treated"
            value={share}
            min={0.1}
            max={0.9}
            step={0.1}
            onChange={setShare}
            format={(v) => `${Math.round(v * 100)}%`}
          />
          <Toggle label="Launch to everyone" checked={launch} onChange={setLaunch} />
        </>
      }
      readout={
        <>
          <Stat
            label="Test: gap per customer"
            value={`${full.gap >= 0 ? "+" : ""}${full.gap.toFixed(2)} orders`}
          />
          <Stat
            label="Launch: change per customer"
            value={`${full.launch >= 0 ? "+" : ""}${full.launch.toFixed(2)} orders`}
          />
          <Stat label="Total orders now" value={served.toFixed(0)} />
        </>
      }
    >
      <ScrollCanvas label="Customers drawing on one supply">
        <svg
          viewBox="0 0 580 200"
          className="block h-auto w-full min-w-[30rem]"
          role="img"
          aria-label={`${launch ? "Full launch" : "Split test"}: treated receive ${m.servedT.toFixed(0)} orders${launch ? "" : `, control ${m.servedC.toFixed(0)}`}, capacity ${capacity}`}
        >
          <Lane from={t} to={pool} />
          {!launch && <Lane from={c} to={pool} dashed />}
          <Lane from={pool} to={out} />
          <Stream from={t} to={pool} rate={m.servedT / 12} phase={0.4} color="var(--series-2)" />
          {!launch && <Stream from={c} to={pool} rate={m.servedC / 12} phase={0.4} />}
          <StageBox
            {...t}
            w={130}
            label={launch ? "All treated" : "Treated"}
            sub={`wants ${m.demandT.toFixed(0)}, gets ${m.servedT.toFixed(0)}`}
            emphasis
          />
          {!launch && (
            <StageBox
              {...c}
              w={130}
              label="Control"
              sub={`wants ${m.demandC.toFixed(0)}, gets ${m.servedC.toFixed(0)}`}
            />
          )}
          <StageBox {...pool} w={120} label="Shared supply" sub={`capacity ${capacity}`} />
          <StageBox {...out} w={110} label="Orders" sub={`${served.toFixed(0)} in total`} />
        </svg>
      </ScrollCanvas>
      <p className="text-ink-secondary m-0 px-2 pt-1 text-xs">
        A sketch with 100 customers, in which the more eager treated customers claim supply first.
      </p>
    </SceneShell>
  );
}

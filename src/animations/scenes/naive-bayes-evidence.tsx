"use client";
import { useState } from "react";
import { SceneShell, Slider, Toggle, Stat, type SceneProps } from "../runtime/scene-shell";
import { EvidenceTrack } from "../engines/bars";
import { sigmoid } from "../lib/models";

// Bernoulli NB on word presence. Rates are P(word present | class) from 1,000 emails per class.
const N = 1000;
const WORDS = [
  { w: "free", spam: 500, ham: 50 },
  { w: "meeting", spam: 100, ham: 400 },
  { w: "winner", spam: 200, ham: 10 },
  { w: "invoice", spam: 50, ham: 150 },
  { w: "crypto", spam: 80, ham: 0 }, // never seen in ham: the zero-frequency problem
] as const;

export default function NaiveBayesEvidence({ spec }: SceneProps) {
  const [on, setOn] = useState<Record<string, boolean>>({
    free: true,
    meeting: true,
    winner: false,
    invoice: false,
    crypto: false,
  });
  const [prior, setPrior] = useState(0.4);
  const [dup, setDup] = useState(false);
  const [alpha, setAlpha] = useState(1);

  const p = (count: number) => (count + alpha) / (N + 2 * alpha);
  const items = WORDS.filter((x) => on[x.w]).flatMap((x) => {
    const ps = p(x.spam);
    const ph = p(x.ham);
    const llr = ph === 0 ? Infinity : Math.log(ps / ph);
    const it = {
      label: `"${x.w}"`,
      value: Number.isFinite(llr) ? llr : 12,
      note: ph === 0 ? "ham likelihood is 0" : `×${(ps / ph).toFixed(1)} odds`,
    };
    return x.w === "free" && dup ? [it, { ...it, label: `"free" (duplicate column)` }] : [it];
  });
  const start = Math.log(prior / (1 - prior));
  const total = items.reduce((s, i) => s + i.value, start);
  const hamImpossible = on.crypto && alpha === 0;
  const posterior = hamImpossible ? 1 : sigmoid(total);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setOn({ free: true, meeting: true, winner: false, invoice: false, crypto: false });
        setPrior(0.4);
        setDup(false);
        setAlpha(1);
      }}
      controls={
        <>
          <fieldset className="m-0 border-0 p-0">
            <legend className="text-ink-secondary mb-1">Words in this email</legend>
            <div className="space-y-1.5">
              {WORDS.map((x) => (
                <Toggle
                  key={x.w}
                  label={`"${x.w}"`}
                  checked={!!on[x.w]}
                  onChange={(v) => setOn((o) => ({ ...o, [x.w]: v }))}
                />
              ))}
            </div>
          </fieldset>
          <Slider
            label="Prior P(spam)"
            value={prior}
            min={0.05}
            max={0.95}
            step={0.01}
            onChange={setPrior}
            format={(v) => v.toFixed(2)}
          />
          <Toggle label='Duplicate the "free" column' checked={dup} onChange={setDup} />
          <Slider
            label="Laplace smoothing α"
            value={alpha}
            min={0}
            max={5}
            step={0.5}
            onChange={setAlpha}
            format={(v) => v.toFixed(1)}
          />
        </>
      }
      readout={
        <>
          <Stat label="Log-odds (spam vs ham)" value={hamImpossible ? "+∞" : total.toFixed(2)} />
          <Stat label="P(spam | email)" value={posterior.toFixed(3)} />
          <p className="text-ink-muted m-0 font-sans text-[11px]">
            {hamImpossible
              ? "With α = 0, one unseen word makes 'ham' impossible, whatever the other words say."
              : dup
                ? "Nothing new was learned, but confidence jumped: the same evidence was counted twice."
                : "Each word adds its own log likelihood ratio, independently of the others."}
          </p>
        </>
      }
    >
      <EvidenceTrack
        start={start}
        startLabel="prior"
        items={items}
        leftLabel="ham"
        rightLabel="spam"
        ariaLabel={`Log-odds track: prior ${start.toFixed(2)}, ${items.length} word contributions, total ${total.toFixed(2)}`}
      />
    </SceneShell>
  );
}

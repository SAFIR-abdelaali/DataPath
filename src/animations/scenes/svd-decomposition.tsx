"use client";
import { useState } from "react";
import { SceneShell, Segmented, Toggle, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { LegendItem } from "../engines/plot2d";
import { Path2D, Plane, VectorArrow, circleImage } from "../engines/linalg/plane";
import { apply, multiply, svd2, type Mat2, type V2 } from "../lib/math";

type Stage = "input" | "rotate" | "stretch" | "final";
const STAGES: { value: Stage; label: string; note: string }[] = [
  { value: "input", label: "Input", note: "Two perpendicular directions v₁ and v₂ on the unit circle" },
  { value: "rotate", label: "Rotate Vᵀ", note: "Vᵀ turns v₁ and v₂ onto the axes" },
  { value: "stretch", label: "Stretch Σ", note: "Each axis is scaled by its singular value" },
  { value: "final", label: "Rotate U", note: "U places the ellipse: v₁ has landed on σ₁u₁" },
];
type Id = "worked" | "shear" | "symmetric";
const MATRICES: Record<Id, { label: string; m: Mat2; range: number }> = {
  worked: { label: "[3, 0; 4, 5]", m: [3, 0, 4, 5], range: 8 },
  shear: { label: "[1, 1.5; 0, 1]", m: [1, 1.5, 0, 1], range: 4 },
  symmetric: { label: "[2, 1; 1, 2]", m: [2, 1, 1, 2], range: 4 },
};

export default function SvdDecomposition({ spec }: SceneProps) {
  const [stage, setStage] = useState<Stage>("input");
  const [id, setId] = useState<Id>("worked");
  const [rank1, setRank1] = useState(false);
  const { m, range } = MATRICES[id];
  const { s, u, v } = svd2(m);
  const sigma: Mat2 = [s[0], 0, 0, rank1 ? 0 : s[1]];
  const vt: Mat2 = [v[0][0], v[0][1], v[1][0], v[1][1]];
  const uMat: Mat2 = [u[0][0], u[1][0], u[0][1], u[1][1]];
  const total: Record<Stage, Mat2> = {
    input: [1, 0, 0, 1],
    rotate: vt,
    stretch: multiply(sigma, vt),
    final: multiply(uMat, multiply(sigma, vt)),
  };
  const current = total[stage];
  const a: V2 = apply(current, v[0]);
  const b: V2 = apply(current, v[1]);
  const index = STAGES.findIndex((x) => x.value === stage);
  const result = total.final;

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setStage("input");
        setId("worked");
        setRank1(false);
      }}
      controls={
        <>
          <ActionButton primary onClick={() => setStage(STAGES[(index + 1) % STAGES.length]!.value)}>
            Next stage
          </ActionButton>
          <Segmented label="Stage" value={stage} onChange={setStage} options={STAGES} />
          <Segmented
            label="Matrix A"
            value={id}
            onChange={setId}
            options={(Object.keys(MATRICES) as Id[]).map((k) => ({ value: k, label: MATRICES[k].label }))}
          />
          <Toggle label="Keep only the largest singular value" checked={rank1} onChange={setRank1} />
        </>
      }
      readout={
        <>
          <Stat label="σ₁" value={s[0].toFixed(3)} />
          <Stat label="σ₂" value={rank1 ? "dropped" : s[1].toFixed(3)} />
          <Stat
            label={rank1 ? "Rank-1 matrix" : "A"}
            value={`[${result.map((x) => x.toFixed(2)).join(", ")}]`}
          />
          {rank1 && <Stat label="Error (Frobenius)" value={s[1].toFixed(3)} />}
          <p className="text-ink-muted m-0 font-sans text-[11px]" role="status">
            {STAGES[index]!.note}
          </p>
        </>
      }
    >
      <Plane
        range={range}
        ariaLabel={`Stage ${index + 1} of 4 of the singular value decomposition: ${STAGES[index]!.note}.`}
      >
        <Path2D points={circleImage([1, 0, 0, 1])} closed color="var(--ink-muted)" width={1.5} dash="3 3" />
        <Path2D points={circleImage(current)} closed color="var(--series-1)" fill="var(--accent-soft)" />
        <VectorArrow to={a} color="var(--series-2)" label="1" width={3} />
        <VectorArrow to={b} color="var(--series-3)" label="2" width={3} />
      </Plane>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--series-2)" label="1: image of v₁" />
        <LegendItem color="var(--series-3)" label="2: image of v₂" />
        <LegendItem color="var(--ink-muted)" label="Unit circle" dash />
      </div>
    </SceneShell>
  );
}

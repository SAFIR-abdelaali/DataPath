"use client";
import { useState } from "react";
import {
  SceneShell,
  Slider,
  Toggle,
  ActionButton,
  Stat,
  ScrollCanvas,
  type SceneProps,
} from "../runtime/scene-shell";
import { layerAssignment } from "../lib/inference";

export default function LayeredExperiments({ spec }: SceneProps) {
  const [layers, setLayers] = useState(3);
  const [per, setPer] = useState(3);
  const [user, setUser] = useState(1);
  const [together, setTogether] = useState(false);
  const rows = layerAssignment(user, layers, per);
  const size = Math.floor(100 / (per + 1));
  // the two colliding tests: the first experiment of layer 1, and the first of layer 2 or the second of layer 1
  const secondLayer = together || layers < 2 ? 0 : 1;
  const secondExp = together || layers < 2 ? 1 : 0;
  const canCollide = per >= 2 || secondLayer !== 0;
  const both = canCollide && secondLayer !== 0 ? (size / 100) ** 2 : 0;
  const colliding = (layer: number, exp: number) =>
    (layer === 0 && exp === 0) || (canCollide && layer === secondLayer && exp === secondExp);
  const interacting = ((layers * (layers - 1)) / 2) * per * per;
  const W = 560;
  const bar = 440;
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setLayers(3);
        setPer(3);
        setUser(1);
        setTogether(false);
      }}
      controls={
        <>
          <Slider label="Number of layers" value={layers} min={1} max={6} onChange={setLayers} />
          <Slider label="Experiments per layer" value={per} min={1} max={5} onChange={setPer} />
          <ActionButton primary onClick={() => setUser((u) => u + 1)}>
            Assign another user
          </ActionButton>
          <Toggle
            label="Put the two colliding tests in one layer"
            checked={together}
            onChange={setTogether}
          />
        </>
      }
      readout={
        <>
          <Stat label="Tests running at once" value={layers * per} />
          <Stat label="Pairs that can overlap" value={interacting} />
          <Stat label="Users seeing both starred tests" value={`${(100 * both).toFixed(1)}%`} />
        </>
      }
    >
      <ScrollCanvas label="One user across layers">
        <svg
          viewBox={`0 0 ${W} ${layers * 48 + 24}`}
          className="block h-auto w-full min-w-[30rem]"
          role="img"
          aria-label={`User ${user}: ${rows.map((r) => `layer ${r.layer + 1} ${r.experiment === null ? "no experiment" : `experiment ${r.experiment + 1}`}`).join("; ")}`}
        >
          {rows.map((row) => {
            const y = 8 + row.layer * 48;
            return (
              <g key={row.layer}>
                <text x={8} y={y + 22} fontSize="12" fill="var(--ink-primary)">
                  Layer {row.layer + 1}
                </text>
                {Array.from({ length: per + 1 }, (_, e) => {
                  const x = 72 + ((e * size) / 100) * bar;
                  const width = ((e === per ? 100 - per * size : size) / 100) * bar;
                  const chosen = e === per ? row.experiment === null : row.experiment === e;
                  const label =
                    e === per
                      ? "none"
                      : `${String.fromCharCode(65 + row.layer)}${e + 1}${colliding(row.layer, e) ? " ★" : ""}`;
                  return (
                    <g key={e}>
                      <rect
                        x={x + 1}
                        y={y}
                        width={width - 2}
                        height={34}
                        rx={5}
                        fill={chosen ? "var(--accent-soft)" : "var(--surface-2)"}
                        stroke={chosen ? "var(--ink-primary)" : "var(--line-axis)"}
                        strokeWidth={chosen ? 2.5 : 1}
                      />
                      <text
                        x={x + width / 2}
                        y={y + 22}
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight={chosen ? 700 : 400}
                        fill="var(--ink-primary)"
                      >
                        {label}
                      </text>
                    </g>
                  );
                })}
                <path
                  d={`M${72 + ((row.bucket + 0.5) / 100) * bar},${y - 1}l-5,-7h10z`}
                  fill="var(--ink-primary)"
                />
              </g>
            );
          })}
          <text x={8} y={layers * 48 + 16} fontSize="11" fill="var(--ink-secondary)">
            User {user}: the bold box in each layer is where their bucket lands. ★ marks two tests that clash.
          </text>
        </svg>
      </ScrollCanvas>
    </SceneShell>
  );
}

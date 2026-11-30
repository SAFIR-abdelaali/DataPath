"use client";
// Points labelled by cluster: a number inside a colored marker, so identity never rests on color.
import { useScales } from "./index";

export const CLUSTER_COLORS = [
  "var(--series-1)",
  "var(--series-2)",
  "var(--series-3)",
  "var(--series-4)",
  "var(--series-7)",
  "var(--series-5)",
];
export const clusterColor = (label: number) =>
  label < 0 ? "var(--ink-muted)" : CLUSTER_COLORS[label % CLUSTER_COLORS.length]!;

export function ClusterPoints({
  points,
  labels,
  hollow,
  r = 7,
  unlabelled = "×",
}: {
  points: { x: number; y: number }[];
  labels: number[];
  /** Points drawn as outlines (for example DBSCAN border points). */
  hollow?: Set<number>;
  r?: number;
  /** Mark for label −1: "×" for noise, empty for not yet assigned. */
  unlabelled?: string;
}) {
  const { sx, sy } = useScales();
  return (
    <g aria-hidden>
      {points.map((p, i) => {
        const label = labels[i]!;
        const color = clusterColor(label);
        const open = hollow?.has(i);
        return (
          <g key={i}>
            <circle
              cx={sx(p.x)}
              cy={sy(p.y)}
              r={r}
              fill={open ? "var(--surface-1)" : color}
              stroke={color}
              strokeWidth={open ? 2.5 : 1}
            />
            <text
              x={sx(p.x)}
              y={sy(p.y) + 3.5}
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fill={open ? "var(--ink-primary)" : "var(--surface-0)"}
            >
              {label < 0 ? unlabelled : label + 1}
            </text>
          </g>
        );
      })}
    </g>
  );
}

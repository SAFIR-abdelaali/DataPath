"use client";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { SceneShell, ScrollCanvas, Segmented, Toggle, Stat, type SceneProps } from "../runtime/scene-shell";
import { HEAD_H, ROW_H, SvgTable, rowCenter } from "../engines/table";
import { joinRows, type JoinType, type Row } from "../lib/sim";
import { duration } from "@/styles/motion";
import { cn } from "@/lib/utils";

const CUSTOMERS: Row[] = [
  { key: 1, label: "Ada" },
  { key: 2, label: "Bo" },
  { key: 3, label: "Cy" },
];
const ORDERS: { key: number | null; id: string }[] = [
  { key: 1, id: "o1" },
  { key: 2, id: "o2" },
  { key: 2, id: "o3" },
  { key: 7, id: "o4" },
  { key: null, id: "o5" },
];

const EXPLAIN: Record<JoinType, string> = {
  inner: "Only pairs whose keys are equal.",
  left: "All matched pairs, plus every customer without an order (order columns are NULL).",
  right: "All matched pairs, plus every order without a customer (customer columns are NULL).",
  full: "All matched pairs, plus the unmatched rows of both sides.",
  semi: "Customers that have at least one order, each listed once.",
  anti: "Customers with no order at all.",
  cross: "Every customer paired with every order; keys are ignored.",
};

export default function JoinRowMatcher({ spec }: SceneProps) {
  const reduced = useReducedMotion() ?? false;
  const [type, setType] = useState<JoinType>("inner");
  const [duplicate, setDuplicate] = useState(false);
  const [hover, setHover] = useState<number | null>(null);

  const customers = duplicate ? [...CUSTOMERS, { key: 2, label: "Bo (dup)" }] : CUSTOMERS;
  const orders: Row[] = ORDERS.map((o) => ({ key: o.key, label: o.id }));
  const result = joinRows(customers, orders, type);
  const leftOnly = type === "semi" || type === "anti";
  const picked = hover !== null ? result[hover] : undefined;

  const used = {
    l: new Set(result.flatMap((r) => (r.l === null ? [] : [r.l]))),
    r: new Set(result.flatMap((r) => (r.r === null ? [] : [r.r]))),
  };
  const dimmed = (side: "l" | "r", n: number) =>
    new Set(Array.from({ length: n }, (_, i) => i).filter((i) => !used[side].has(i)));
  const matches = customers.flatMap((c, l) =>
    orders.flatMap((o, r) => (c.key !== null && c.key === o.key ? [{ l, r }] : [])),
  );

  const LY = 26;
  const LW = 2 * 92;
  const RX = 360;
  const height = LY + HEAD_H + orders.length * ROW_H + 12;
  const cell = (side: "l" | "r", i: number | null) => {
    if (i === null) return ["NULL", "NULL"];
    const row = side === "l" ? customers[i]! : orders[i]!;
    return side === "l" ? [row.key ?? "NULL", row.label] : [row.label, row.key ?? "NULL"];
  };

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setType("inner");
        setDuplicate(false);
      }}
      controls={
        <>
          <Segmented
            label="Join type"
            value={type}
            onChange={(v) => {
              setType(v);
              setHover(null);
            }}
            options={(["inner", "left", "right", "full", "semi", "anti", "cross"] as const).map((v) => ({
              value: v,
              label: v,
            }))}
          />
          <Toggle label="Add a duplicate customer_id 2" checked={duplicate} onChange={setDuplicate} />
        </>
      }
      readout={
        <>
          <Stat label="customers" value={`${customers.length} rows`} />
          <Stat label="orders" value={`${orders.length} rows`} />
          <Stat label="result" value={`${result.length} rows`} />
          <p className="text-ink-muted m-0 font-sans text-[11px]" role="status">
            {EXPLAIN[type]}
          </p>
        </>
      }
    >
      <ScrollCanvas label="Join diagram">
        <svg
          viewBox={`0 0 560 ${height}`}
          className="block h-auto w-full"
          role="img"
          aria-label={`customers and orders tables with matching rows connected. ${type} join returns ${result.length} rows.`}
        >
          {type !== "cross" &&
            matches.map(({ l, r }) => {
              const on = picked ? picked.l === l && (picked.r === r || picked.r === null) : type !== "anti";
              return (
                <motion.line
                  key={`${l}-${r}`}
                  x1={LW + 10}
                  y1={rowCenter(LY, l)}
                  x2={RX}
                  y2={rowCenter(LY, r)}
                  stroke={on ? "var(--accent)" : "var(--line-axis)"}
                  strokeWidth={on ? 2 : 1}
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: reduced ? 0 : duration.slow }}
                />
              );
            })}
          <SvgTable
            x={10}
            y={LY}
            title="customers"
            columns={["customer_id", "name"]}
            colWidth={92}
            rows={customers.map((c) => [c.key ?? "NULL", c.label])}
            lit={picked && picked.l !== null ? new Set([picked.l]) : undefined}
            dim={dimmed("l", customers.length)}
          />
          <SvgTable
            x={RX}
            y={LY}
            title="orders"
            columns={["order_id", "customer_id"]}
            colWidth={95}
            rows={orders.map((o) => [o.label, o.key ?? "NULL"])}
            lit={picked && picked.r !== null ? new Set([picked.r]) : undefined}
            dim={leftOnly ? new Set(orders.map((_, i) => i)) : dimmed("r", orders.length)}
          />
        </svg>
      </ScrollCanvas>
      <div className="max-h-64 overflow-auto px-1">
        <table className="m-0 w-full font-mono text-xs">
          <caption className="text-ink-secondary py-1 text-left font-sans">
            Result of the {type} join. Point at or focus a row to see where it came from.
          </caption>
          <thead>
            <tr>
              <th scope="col">customer_id</th>
              <th scope="col">name</th>
              {!leftOnly && (
                <>
                  <th scope="col">order_id</th>
                  <th scope="col">o.customer_id</th>
                </>
              )}
              <th scope="col">kind</th>
            </tr>
          </thead>
          <tbody>
            {result.map((row, i) => (
              <tr
                key={`${type}-${row.l}-${row.r}`}
                tabIndex={0}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                className={cn(hover === i && "bg-accent-soft")}
              >
                {cell("l", row.l).map((v, j) => (
                  <td key={`l${j}`}>{v}</td>
                ))}
                {!leftOnly && cell("r", row.r).map((v, j) => <td key={`r${j}`}>{v}</td>)}
                <td className="text-ink-muted">
                  {leftOnly
                    ? type === "semi"
                      ? "has a match"
                      : "no match"
                    : type === "cross"
                      ? "pair"
                      : row.l !== null && row.r !== null
                        ? "matched"
                        : "unmatched"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SceneShell>
  );
}

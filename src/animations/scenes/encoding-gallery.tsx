"use client";
import { useState } from "react";
import { SceneShell, Slider, Segmented, Toggle, Stat, type SceneProps } from "../runtime/scene-shell";
import { CITIES, CITY_ROWS, bucketOf, targetEncode } from "../lib/ml-unsup";

type Encoding = "onehot" | "ordinal" | "frequency" | "target" | "hashing";

export default function EncodingGallery({ spec }: SceneProps) {
  const [encoding, setEncoding] = useState<Encoding>("onehot");
  const [m, setM] = useState(0);
  const [crossFit, setCrossFit] = useState(false);
  const [buckets, setBuckets] = useState(3);

  const target = targetEncode(CITY_ROWS, m, crossFit);
  const columns: { name: string; values: string[] }[] =
    encoding === "onehot"
      ? CITIES.map((c) => ({ name: `is ${c}`, values: CITY_ROWS.map((r) => (r.city === c ? "1" : "0")) }))
      : encoding === "ordinal"
        ? [{ name: "city code", values: CITY_ROWS.map((r) => String(CITIES.indexOf(r.city) + 1)) }]
        : encoding === "frequency"
          ? [
              {
                name: "city count",
                values: CITY_ROWS.map((r) => String(CITY_ROWS.filter((o) => o.city === r.city).length)),
              },
            ]
          : encoding === "target"
            ? [{ name: "target code", values: target.map((v) => v.toFixed(2)) }]
            : Array.from({ length: buckets }, (_, b) => ({
                name: `bucket ${b + 1}`,
                values: CITY_ROWS.map((r) => (bucketOf(r.city, buckets) === b ? "1" : "0")),
              }));

  const used = new Set(CITIES.map((c) => bucketOf(c, buckets)));
  const note: Record<Encoding, string> = {
    onehot: "One column per city: clear, but the width grows with the number of cities.",
    ordinal: "The codes invent an order and spacing that cities do not have.",
    frequency: "Cities with equal counts become indistinguishable.",
    target: crossFit
      ? "Each row is encoded from the other rows only, so it cannot see its own outcome."
      : m === 0
        ? "Leak: a city with one row is encoded as exactly that row's outcome."
        : "Smoothing softens the leak, but each row still includes its own outcome.",
    hashing:
      used.size < CITIES.length
        ? "Collision: different cities share a bucket."
        : "No collision at this size, with these cities.",
  };
  const cell = "border-line border px-2 py-1 text-right font-mono tabular-nums";

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setEncoding("onehot");
        setM(0);
        setCrossFit(false);
        setBuckets(3);
      }}
      controls={
        <>
          <Segmented
            label="Encoding"
            value={encoding}
            onChange={setEncoding}
            options={[
              { value: "onehot", label: "One-hot" },
              { value: "ordinal", label: "Ordinal" },
              { value: "frequency", label: "Frequency" },
              { value: "target", label: "Target" },
              { value: "hashing", label: "Hashing" },
            ]}
          />
          {encoding === "target" && (
            <>
              <Slider label="Smoothing m" value={m} min={0} max={20} onChange={setM} />
              <Toggle label="Leave the row's own outcome out" checked={crossFit} onChange={setCrossFit} />
            </>
          )}
          {encoding === "hashing" && (
            <Slider label="Number of buckets" value={buckets} min={2} max={6} onChange={setBuckets} />
          )}
        </>
      }
      readout={
        <>
          <Stat label="New columns" value={columns.length} />
          <Stat label="Overall purchase rate" value="0.50" />
        </>
      }
    >
      <div className="overflow-x-auto" role="region" aria-label="Encoded table" tabIndex={0}>
        <table className="text-ink w-full border-collapse text-sm">
          <caption className="sr-only">Eight rows with their city, outcome and encoded columns</caption>
          <thead>
            <tr>
              <th scope="col" className="border-line border px-2 py-1 text-left">
                City
              </th>
              <th scope="col" className="border-line border px-2 py-1 text-right">
                Bought
              </th>
              {columns.map((c) => (
                <th scope="col" key={c.name} className="border-line bg-surface-2 border px-2 py-1 text-right">
                  {c.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CITY_ROWS.map((r, i) => (
              <tr key={i}>
                <th scope="row" className="border-line border px-2 py-1 text-left font-normal">
                  {r.city}
                </th>
                <td className={cell}>{r.bought}</td>
                {columns.map((c) => (
                  <td key={c.name} className={cell}>
                    {c.values[i]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-ink-secondary m-0 px-2 pt-2 text-sm" aria-live="polite">
        {note[encoding]}
      </p>
    </SceneShell>
  );
}

// The social preview image for a shared result.
import { ImageResponse } from "next/og";
import { MODE_LABEL, parseShare, TRACK_LABEL } from "@/lib/practice/share";

const ACCENT = {
  foundations: "#aab4c3",
  "data-scientist": "#f2a65a",
  "data-engineer": "#38c6d9",
  all: "#b8f25c",
} as const;

export function GET(request: Request) {
  const result = parseShare(Object.fromEntries(new URL(request.url).searchParams));
  if (!result) return new Response("Invalid result", { status: 400 });
  const stat = (label: string, value: string) => (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div style={{ fontSize: 26, color: "#8a94a3", letterSpacing: 3 }}>{label}</div>
      <div style={{ fontSize: 64, color: "#e8edf4" }}>{value}</div>
    </div>
  );
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#0b0e13",
        padding: 72,
        borderLeft: `16px solid ${ACCENT[result.track]}`,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32 }}>
        <div style={{ color: "#b8f25c" }}>DataPath</div>
        <div style={{ color: ACCENT[result.track] }}>{TRACK_LABEL[result.track]}</div>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 32 }}>
        <div style={{ fontSize: 220, lineHeight: 1, color: "#e8edf4" }}>{`${result.score}%`}</div>
        <div style={{ fontSize: 40, color: "#aab4c3", paddingBottom: 24 }}>{MODE_LABEL[result.mode]}</div>
      </div>
      <div style={{ display: "flex", gap: 96 }}>
        {stat("CORRECT", `${result.correct} / ${result.total}`)}
        {stat("POINTS", String(result.points))}
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=31536000, immutable" },
    },
  );
}

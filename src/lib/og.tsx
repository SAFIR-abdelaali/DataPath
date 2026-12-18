// The social preview card: the eye, the name and one line, drawn with plain shapes and colors.
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 } as const;
export const ogAlt = "DataPath: learn data concepts from the complete fundamentals to the edge";

export function ogCard() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 80px",
        background: "linear-gradient(135deg, #07141a 0%, #0d2028 60%, #0f3a3a 100%)",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", maxWidth: 560 }}>
        <div style={{ display: "flex", fontSize: 112, fontWeight: 800, lineHeight: 1 }}>
          <span style={{ color: "#ecf8f7" }}>Data</span>
          <span style={{ color: "#2dd4bf" }}>Path</span>
        </div>
        <div style={{ marginTop: 28, fontSize: 36, lineHeight: 1.3, color: "#b4d0d0" }}>
          Learn data concepts from the complete fundamentals to the edge.
        </div>
      </div>
      <svg width="470" height="300" viewBox="0 0 470 300">
        <path
          d="M10 150 Q235 -60 460 150 Q235 360 10 150 Z"
          fill="#061218"
          stroke="#2dd4bf"
          strokeWidth="9"
          strokeLinejoin="round"
        />
        <circle cx="235" cy="150" r="82" fill="#0e9aa7" />
        <circle cx="235" cy="150" r="62" fill="#2dd4bf" />
        <circle cx="235" cy="150" r="34" fill="#02060a" />
        <circle cx="262" cy="124" r="11" fill="#ffffff" />
        <path
          d="M235 45 V10 M130 68 L110 36 M340 68 L360 36"
          stroke="#2dd4bf"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M235 255 V290 M130 232 L110 264 M340 232 L360 264"
          stroke="#2dd4bf"
          strokeWidth="8"
          strokeLinecap="round"
        />
      </svg>
    </div>,
    ogSize,
  );
}

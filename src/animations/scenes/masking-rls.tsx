"use client";
import { defineScene, flag, pick } from "../kit";

const ROWS = [
  { id: 1, region: "north", email: "ada@example.com", spend: 120 },
  { id: 2, region: "south", email: "bo@example.com", spend: 80 },
  { id: 3, region: "north", email: "cy@example.com", spend: 200 },
  { id: 4, region: "south", email: "di@example.com", spend: 40 },
];

export default defineScene({
  controls: [
    pick("role", "User role", ["north analyst", "global analyst", "table owner"]),
    flag("mask", "Column masking", true),
    flag("rls", "Row policy", true),
  ],
  view: ({ on, s }) => {
    const role = s("role");
    const owner = role === "table owner";
    const filtered = on("rls") && role === "north analyst";
    const masked = on("mask") && !owner;
    const rows = ROWS.filter((r) => !filtered || r.region === "north");
    return {
      panels: [
        {
          kind: "table",
          title: "SELECT * as this role",
          head: ["id", "region", "email", "spend"],
          rows: rows.map((r) => ({
            cells: [r.id, r.region, masked ? `${r.email[0]}***@***` : r.email, r.spend],
            tone: masked ? undefined : ("d" as const),
          })),
        },
      ],
      stats: [
        ["Rows visible", `${rows.length} of 4`],
        ["Emails readable", masked ? "no" : "yes"],
        ["Total spend seen", rows.reduce((a, r) => a + r.spend, 0)],
      ],
      note: owner
        ? "The owner bypasses these rules here, which is why few identities should own sensitive tables."
        : filtered
          ? "The same query returns only this analyst's region, whatever tool sends it."
          : !masked
            ? "Without masking the identifiers are readable by every analyst."
            : "Rows are visible but identifiers are hidden from analysts.",
    };
  },
});

"use client";
import { defineScene, num, flag, pick } from "../kit";

const RECORDS = [
  { id: 1, item: "kettle", qty: 1, note: "Leave at the door please" },
  { id: 2, item: "lamp", qty: 3, note: "Photo of a damaged box attached" },
  { id: 3, item: "desk", qty: 1, note: "Voice message about delivery time" },
];

export default defineScene({
  controls: [
    pick("shape", "Representation", ["table", "nested document", "free content"]),
    flag("field", "Add a new field: gift"),
    num("rec", "Record", 1, 3, 1),
  ],
  view: ({ n, on, s }) => {
    const r = RECORDS[n("rec") - 1]!;
    const shape = s("shape");
    const gift = on("field") && n("rec") === 2;
    const panel =
      shape === "table"
        ? {
            kind: "table" as const,
            head: on("field") ? ["order_id", "item", "qty", "gift"] : ["order_id", "item", "qty"],
            rows: RECORDS.map((x, i) => ({
              cells: on("field") ? [x.id, x.item, x.qty, i === 1 ? "yes" : "NULL"] : [x.id, x.item, x.qty],
              tone: i === n("rec") - 1 ? ("b" as const) : undefined,
            })),
          }
        : shape === "nested document"
          ? {
              kind: "table" as const,
              head: ["document"],
              rows: [
                "{",
                `  "order_id": ${r.id},`,
                `  "lines": [ { "item": "${r.item}", "qty": ${r.qty} } ]${gift ? "," : ""}`,
                ...(gift ? ['  "gift": { "wrap": true }'] : []),
                "}",
              ].map((line) => ({ cells: [line], tone: line.includes("gift") ? ("b" as const) : undefined })),
            }
          : {
              kind: "table" as const,
              head: ["content", "what it is"],
              rows: [{ cells: [r.note, "text, image or audio with no fields"], tone: "b" as const }],
            };
    return {
      panels: [panel],
      stats: [
        [
          "Shape",
          shape === "table" ? "structured" : shape === "nested document" ? "semi-structured" : "unstructured",
        ],
        [
          "Ready for SQL columns",
          shape === "table" ? "yes" : shape === "nested document" ? "after extraction" : "after processing",
        ],
        [
          "Change needed for the new field",
          !on("field")
            ? "none"
            : shape === "table"
              ? "alter the schema, nulls elsewhere"
              : shape === "nested document"
                ? "only the record that has it"
                : "mentioned in the content, if at all",
        ],
      ],
      note:
        shape === "table"
          ? "Every row has the same columns, which makes querying easy and change explicit."
          : shape === "nested document"
            ? "Each document carries its own field names, so shapes may differ between records."
            : "The meaning is inside the content and must be extracted before analysis.",
    };
  },
});

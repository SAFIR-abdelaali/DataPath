"use client";
import { defineScene, flag, pick } from "../kit";

export default defineScene({
  controls: [
    pick("change", "Change", ["add field", "remove field", "rename field"]),
    flag("def", "Default value present"),
    pick("mode", "Compatibility mode", ["backward", "forward", "full"]),
  ],
  view: ({ on, s }) => {
    const [change, def, mode] = [s("change"), on("def"), s("mode")];
    // "default" refers to the field that changes
    const newReadsOld = change === "remove field" ? true : def;
    const oldReadsNew = change === "add field" ? true : def;
    const ok =
      mode === "backward" ? newReadsOld : mode === "forward" ? oldReadsNew : newReadsOld && oldReadsNew;
    const v1 = change === "add field" ? ["id", "amount"] : ["id", "amount", "coupon"];
    const v2 =
      change === "add field"
        ? ["id", "amount", "coupon"]
        : change === "remove field"
          ? ["id", "amount"]
          : ["id", "amount", "voucher"];
    return {
      panels: [
        {
          kind: "table",
          head: ["version", "fields", "default on the changed field"],
          rows: [
            { cells: ["1", v1.join(", "), change === "add field" ? "—" : def ? "yes" : "no"] },
            { cells: ["2", v2.join(", "), change === "remove field" ? "—" : def ? "yes" : "no"] },
          ],
        },
        {
          kind: "table",
          head: ["direction", "works", "required by the mode"],
          rows: [
            {
              cells: [
                "new reader, old data (backward)",
                newReadsOld ? "yes" : "no",
                mode !== "forward" ? "yes" : "no",
              ],
              tone: newReadsOld ? ("good" as const) : ("bad" as const),
            },
            {
              cells: [
                "old reader, new data (forward)",
                oldReadsNew ? "yes" : "no",
                mode !== "backward" ? "yes" : "no",
              ],
              tone: oldReadsNew ? ("good" as const) : ("bad" as const),
            },
          ],
        },
      ],
      stats: [
        ["Registry", ok ? "accepts" : "rejects"],
        [
          "Upgrade first",
          !ok
            ? "fix the change"
            : mode === "backward"
              ? "consumers"
              : mode === "forward"
                ? "producers"
                : "either side",
        ],
      ],
      note:
        change === "rename field"
          ? "Fields are matched by name, so a rename behaves like removing one field and adding another."
          : change === "add field"
            ? def
              ? "The new reader fills the missing field from the default, and the old reader ignores it."
              : "Old data lack the field and the new reader has nothing to fill it with."
            : def
              ? "The old reader falls back to its default when the field disappears."
              : "The old reader expects a field that new data no longer carry.",
    };
  },
});

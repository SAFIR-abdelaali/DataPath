"use client";
import { defineScene, num, flag, range } from "../kit";

const NODE_GIB = 16;
const NODES = 3;

export default defineScene({
  controls: [
    num("req", "Memory request per pod (GiB)", 2, 12, 6),
    num("pods", "Pods wanted", 1, 12, 6),
    flag("oom", "Pod 1 exceeds its memory limit"),
  ],
  view: ({ n, on }) => {
    const [req, wanted] = [n("req"), n("pods")];
    const perNode = Math.floor(NODE_GIB / req);
    const placed = Math.min(wanted, perNode * NODES);
    const where = range(NODES).map((node) => range(placed).filter((p) => p % NODES === node));
    return {
      panels: [
        {
          kind: "table",
          head: ["node (16 GiB)", "pods", "reserved GiB", "free GiB"],
          rows: where.map((list, node) => ({
            cells: [
              node + 1,
              list
                .map((p) => (p === 0 && on("oom") ? "pod 1 killed, retrying" : `pod ${p + 1}`))
                .join(", ") || "empty",
              list.length * req,
              NODE_GIB - list.length * req,
            ],
            tone: on("oom") && list.includes(0) ? ("bad" as const) : undefined,
          })),
        },
      ],
      stats: [
        ["Pods running", placed - (on("oom") ? 1 : 0)],
        ["Pods waiting", wanted - placed],
        ["Memory stranded", `${NODES * NODE_GIB - placed * req} GiB`],
      ],
      note: on("oom")
        ? "Exceeding the memory limit terminates the container; the job retries it after a delay."
        : wanted > placed
          ? "No node has room for another request of this size, so pods wait even though some memory is free."
          : "The scheduler places pods by what they request, not by what they will use.",
    };
  },
});

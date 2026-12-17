"use client";
import { defineScene, num, flag, steps, range } from "../kit";

const STEPS = ["heartbeats", "leader unreachable", "timeout: candidacy", "votes counted"];

export default defineScene({
  controls: [
    steps("at", "Election", STEPS),
    num("size", "Nodes", 3, 7, 5, 2),
    flag("split", "Split the network (old leader in the smaller side)"),
  ],
  view: ({ n, on }) => {
    const [at, size, split] = [n("at"), n("size"), on("split")];
    const majority = Math.floor(size / 2) + 1;
    const minority = Math.floor(size / 2);
    // without a split only the old leader (node 1) is lost
    const side = (i: number) => (split ? (i < minority ? "small" : "large") : i === 0 ? "gone" : "large");
    const candidate = split ? minority : 1;
    const voters = range(size).filter((i) => side(i) === "large").length;
    const wins = voters >= majority;
    return {
      panels: [
        {
          kind: "table",
          head: ["node", "side", "role", "term", "votes for"],
          rows: range(size).map((i) => {
            const oldLeader = i === 0;
            const elected = at >= 3 && wins && i === candidate;
            const role = elected
              ? "leader"
              : oldLeader
                ? at === 0
                  ? "leader"
                  : split
                    ? "old leader, cannot commit"
                    : "stopped"
                : at >= 2 && i === candidate
                  ? "candidate"
                  : "follower";
            const sees = side(i) === "large";
            return {
              cells: [
                i + 1,
                split ? side(i) : oldLeader && at > 0 ? "unreachable" : "connected",
                role,
                at >= 2 && sees ? 2 : 1,
                at >= 3 && sees ? `node ${candidate + 1}` : "—",
              ],
              tone:
                elected || (at === 0 && oldLeader)
                  ? ("b" as const)
                  : oldLeader && at > 0
                    ? ("bad" as const)
                    : undefined,
            };
          }),
        },
      ],
      stats: [
        ["Majority needed", majority],
        ["Votes available", at >= 3 ? voters : "pending"],
        [
          "Leader that can commit",
          at === 0 ? "node 1" : at >= 3 && wins ? `node ${candidate + 1}` : "none yet",
        ],
      ],
      note: [
        "The leader's heartbeats keep followers from starting an election.",
        split
          ? "The network splits and the larger side stops hearing the leader."
          : "The leader stops and heartbeats cease.",
        "A follower's randomized timeout expires first: it raises the term, votes for itself and asks for votes.",
        split
          ? "The larger side has a majority and elects a leader; the old one cannot commit anything."
          : "A majority votes for the candidate, which becomes leader of the new term.",
      ][at]!,
    };
  },
});

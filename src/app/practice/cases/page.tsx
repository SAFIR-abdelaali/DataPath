import Link from "next/link";
import type { Metadata } from "next";
import { getAllCases } from "@/lib/content";

export const metadata: Metadata = {
  title: "Case studies",
  description: "Multi-step interview case studies with rubrics and model answers.",
};

export default function CasesPage() {
  return (
    <>
      <h1>Case studies</h1>
      <ul>
        {getAllCases().map((c) => (
          <li key={c.id}>
            <Link href={`/practice/cases/${c.id}`}>{c.title}</Link>{" "}
            <span className="muted">
              ({c.track}, level {c.level}, ~{c.estimatedMinutes} min)
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

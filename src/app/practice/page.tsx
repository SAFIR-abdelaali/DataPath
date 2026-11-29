import Link from "next/link";
import type { Metadata } from "next";
import { getAllCases, getAllMcqs } from "@/lib/content";

export const metadata: Metadata = {
  title: "Practice",
  description: "Interview-style questions and case studies with full explanations.",
};

export default function PracticePage() {
  return (
    <>
      <h1>Practice</h1>
      <div className="grid">
        <section className="card">
          <h2>Multiple-choice questions</h2>
          <p>{getAllMcqs().length} questions, each with an explanation for every option.</p>
          <Link href="/practice/mcq">Browse questions</Link>
        </section>
        <section className="card">
          <h2>Case studies</h2>
          <p>{getAllCases().length} multi-step cases with rubrics and model answers.</p>
          <Link href="/practice/cases">Browse cases</Link>
        </section>
      </div>
      <p className="muted">
        Learn, timed, drill, mixed and weak-spots modes are built in the practice-engine phase.
      </p>
    </>
  );
}

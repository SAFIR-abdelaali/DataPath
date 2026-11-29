import Link from "next/link";
import { getContentStats, getTracks, trackHref } from "@/lib/content";

export default function Home() {
  const stats = getContentStats();
  return (
    <>
      <h1>From zero to interview-ready in data</h1>
      <p>
        Learn how every model, statistical method and data system actually works: definitions, intuition,
        formulas and interactive explanations. Then practice with questions and case studies modeled on real
        interviews.
      </p>
      <p className="muted">
        {stats.modules} modules mapped · {stats.authored} published so far · {stats.mcqs} questions ·{" "}
        {stats.models} model profiles · {stats.cases} case studies
      </p>
      <div className="grid">
        {getTracks().map((t) => (
          <section key={t.id} className="card" aria-labelledby={`t-${t.id}`}>
            <h2 id={`t-${t.id}`}>{t.title}</h2>
            <p>{t.tagline}</p>
            <Link href={trackHref(t.id)}>Explore the {t.title} path</Link>
          </section>
        ))}
      </div>
      <h2>How it works</h2>
      <ol>
        <li>Pick a track and start at your level, from absolute beginner to staff.</li>
        <li>Read concept lessons with animations, formulas and model comparisons.</li>
        <li>Practice with explained multiple-choice questions and multi-step case studies.</li>
        <li>Track your readiness per track and review weak topics with spaced repetition.</li>
      </ol>
      <p>
        <Link href="/foundations">Start with the foundations</Link>
      </p>
    </>
  );
}

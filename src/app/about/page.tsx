import type { Metadata } from "next";
import { getSources } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description: "How DataPath content is made, and the sources behind it.",
};

export default function AboutPage() {
  const sources = getSources().filter((s) => s.usage === "facts");
  return (
    <>
      <h1>About DataPath</h1>
      <p>
        DataPath teaches the concepts behind data science and data engineering interviews. All explanations,
        questions and case studies are original. Technical claims are checked against at least two of the
        sources below, and version-specific facts record the version and date they were checked.
      </p>
      <h2>Sources</h2>
      <ul>
        {sources.map((s) => (
          <li key={s.id}>
            <a href={s.url} rel="noopener noreferrer" target="_blank">
              {s.title}
            </a>{" "}
            <span className="muted">
              · {s.publisher} · {s.license}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

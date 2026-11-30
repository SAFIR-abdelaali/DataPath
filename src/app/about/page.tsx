import type { Metadata } from "next";
import { getSources } from "@/lib/content";
import { PageHeader } from "@/components/layout/page-header";
import { repoUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "How DataPath content is made, and the sources behind it.",
};

export default function AboutPage() {
  const sources = getSources().filter((s) => s.usage === "facts");
  return (
    <>
      <PageHeader title="About DataPath">
        DataPath teaches the concepts behind data science and data engineering interviews. All explanations,
        questions and case studies are original. Technical claims are checked against at least two of the
        sources below, and version-specific facts record the version and date they were checked.
      </PageHeader>
      <h2>Open source</h2>
      <p>
        DataPath is free, has no accounts and keeps your progress only in this browser. The code is under the{" "}
        <a href={`${repoUrl}/blob/main/LICENSE`} rel="noopener noreferrer" target="_blank">
          MIT License
        </a>{" "}
        and the lessons, questions and case studies under{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener noreferrer" target="_blank">
          CC BY 4.0
        </a>
        . Corrections and new content are welcome on{" "}
        <a href={repoUrl} rel="noopener noreferrer" target="_blank">
          GitHub
        </a>
        .
      </p>
      <h2>Sources</h2>
      <ul className="m-0 grid list-none gap-x-8 p-0 md:grid-cols-2">
        {sources.map((s) => (
          <li key={s.id} className="border-line border-b py-2 text-sm">
            <a href={s.url} rel="noopener noreferrer" target="_blank">
              {s.title}
            </a>
            <span className="text-ink-muted block text-xs">
              {s.publisher} · {s.license}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, FileQuestion, FlaskConical } from "lucide-react";
import { getAllCases, getAllMcqs } from "@/lib/content";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Practice",
  description: "Interview-style questions and case studies with full explanations.",
};

export default function PracticePage() {
  const items = [
    {
      Icon: FileQuestion,
      title: "Multiple-choice questions",
      body: `${getAllMcqs().length} questions, each with an explanation for every option.`,
      href: "/practice/mcq",
      cta: "Browse questions",
    },
    {
      Icon: FlaskConical,
      title: "Case studies",
      body: `${getAllCases().length} multi-step cases with hints, rubrics and model answers.`,
      href: "/practice/cases",
      cta: "Browse cases",
    },
  ];
  return (
    <>
      <PageHeader eyebrow="Practice" title="Practice">
        Check what you understand, then explain it the way an interviewer will ask for it.
      </PageHeader>
      <div className="grid gap-4 md:grid-cols-2">
        {items.map(({ Icon, title, body, href, cta }) => (
          <Card key={href} grid className="flex flex-col items-start gap-2">
            <Icon size={24} strokeWidth={1.5} className="text-accent" aria-hidden />
            <CardTitle>{title}</CardTitle>
            <p className="text-ink-secondary m-0 text-sm">{body}</p>
            <Button asChild variant="secondary" className="mt-2">
              <Link href={href} className="no-underline">
                {cta} <ArrowRight size={16} aria-hidden />
              </Link>
            </Button>
          </Card>
        ))}
      </div>
      <p className="text-ink-muted mt-6 text-sm">
        Timed, drill, mixed and weak-spot modes with scoring arrive with the practice engine.
      </p>
    </>
  );
}

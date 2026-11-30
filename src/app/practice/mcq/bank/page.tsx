import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import { BankBrowser } from "@/components/practice/bank-browser";
import { PageHeader } from "@/components/layout/page-header";
import { getTracks } from "@/lib/content";
import { getBankItems, getPracticeModules } from "@/lib/content/practice";

export const metadata: Metadata = {
  title: "Question bank",
  description: "Browse every DataPath question by track, level, topic, difficulty and type.",
};

export default function BankPage() {
  return (
    <>
      <PageHeader eyebrow="Practice" title="Question bank">
        Find questions by topic or difficulty, answer in your head, then open the explanations.
      </PageHeader>
      <BankBrowser
        items={getBankItems()}
        modules={getPracticeModules()}
        areas={getTracks().flatMap((t) => t.areas.map((a) => ({ id: a.id, title: a.title, track: t.id })))}
      />
    </>
  );
}

import type { Metadata } from "next";
import { getNodes } from "@/lib/content/nodes";
import { getQuestionIndex } from "@/lib/content/practice";
import { PageHeader } from "@/components/layout/page-header";
import { DashboardClient } from "./dashboard-client";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your progress across DataPath tracks.",
};

export default function DashboardPage() {
  const index = getQuestionIndex();
  const tags = (track: string) => [...new Set(index.filter((q) => q.track === track).flatMap((q) => q.tags))];
  return (
    <>
      <PageHeader eyebrow="Your progress" title="Your dashboard" />
      <DashboardClient
        modules={getNodes()}
        questionIds={index.map((q) => q.id)}
        trackTags={{
          foundations: tags("foundations"),
          "data-scientist": tags("data-scientist"),
          "data-engineer": tags("data-engineer"),
        }}
      />
    </>
  );
}

import type { Metadata } from "next";
import { getNodes } from "@/lib/content/nodes";
import { PageHeader } from "@/components/layout/page-header";
import { DashboardClient } from "./dashboard-client";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your progress across DataPath tracks.",
};

export default function DashboardPage() {
  return (
    <>
      <PageHeader eyebrow="Your progress" title="Your dashboard" />
      <DashboardClient modules={getNodes()} />
    </>
  );
}

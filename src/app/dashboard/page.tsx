import type { Metadata } from "next";
import { getAllModules, moduleHref } from "@/lib/content";
import { DashboardClient } from "./dashboard-client";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your progress across DataPath tracks.",
};

export default function DashboardPage() {
  const modules = getAllModules().map((m) => ({
    id: m.id,
    title: m.title,
    track: m.track,
    level: m.level,
    href: moduleHref(m),
  }));
  return (
    <>
      <h1>Your dashboard</h1>
      <DashboardClient modules={modules} />
    </>
  );
}

import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { SearchClient } from "./search-client";

export const metadata: Metadata = { title: "Search", description: "Search modules, definitions and models." };

export default function SearchPage() {
  return (
    <>
      <PageHeader title="Search">Tip: press Ctrl K (⌘K on Mac) on any page.</PageHeader>
      <SearchClient />
    </>
  );
}

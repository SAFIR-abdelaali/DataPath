import type { Metadata } from "next";
import { SearchClient } from "./search-client";

export const metadata: Metadata = { title: "Search", description: "Search modules, definitions and models." };

export default function SearchPage() {
  return (
    <>
      <h1>Search</h1>
      <SearchClient />
    </>
  );
}

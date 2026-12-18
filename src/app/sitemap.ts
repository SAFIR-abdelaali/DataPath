import type { MetadataRoute } from "next";
import { getAllCases, getAllModules, moduleHref } from "@/lib/content";
import { siteUrl } from "@/lib/site";

const STATIC_PATHS = [
  "/",
  "/foundations",
  "/tracks/data-scientist",
  "/tracks/data-engineer",
  "/roadmap",
  "/practice",
  "/practice/mcq",
  "/practice/mcq/bank",
  "/practice/cases",
  "/about",
  "/privacy",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...STATIC_PATHS.map((p) => ({ url: `${siteUrl}${p}` })),
    ...getAllModules()
      .filter((m) => m.status !== "planned")
      .map((m) => ({ url: `${siteUrl}${moduleHref(m)}` })),
    ...getAllCases().map((c) => ({ url: `${siteUrl}/practice/cases/${c.id}` })),
  ];
}

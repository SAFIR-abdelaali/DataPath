import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { TrackRoadmap } from "@/components/layout/track-roadmap";
import { getTrack } from "@/lib/content";

const TRACKS = ["data-scientist", "data-engineer"] as const;
type T = (typeof TRACKS)[number];

export const dynamicParams = false;
export function generateStaticParams() {
  return TRACKS.map((track) => ({ track }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ track: string }>;
}): Promise<Metadata> {
  const t = getTrack((await params).track as T);
  return t ? { title: `${t.title} track`, description: t.description } : {};
}

export default async function TrackPage({ params }: { params: Promise<{ track: string }> }) {
  const { track } = await params;
  if (!(TRACKS as readonly string[]).includes(track)) notFound();
  return <TrackRoadmap trackId={track as T} />;
}

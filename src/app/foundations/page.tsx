import type { Metadata } from "next";
import { TrackRoadmap } from "@/components/layout/track-roadmap";

export const metadata: Metadata = {
  title: "Shared Foundations",
  description:
    "Math, probability, statistics and data concepts that both Data Scientists and Data Engineers need.",
};

export default function FoundationsPage() {
  return <TrackRoadmap trackId="foundations" />;
}

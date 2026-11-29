import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import { PracticeApp } from "@/components/practice/practice-app";
import { getTracks } from "@/lib/content";
import { getNodes } from "@/lib/content/nodes";
import { getPracticeModules, getQuestionIndex } from "@/lib/content/practice";

export const metadata: Metadata = {
  title: "Practice questions",
  description: "Scored multiple-choice sessions with a full correction for every option.",
};

export default function McqPage() {
  const tracks = getTracks();
  return (
    <PracticeApp
      index={getQuestionIndex()}
      modules={getPracticeModules()}
      areas={tracks.flatMap((t) => t.areas.map((a) => ({ id: a.id, title: a.title, track: t.id })))}
      nodes={getNodes()}
      trackTitles={Object.fromEntries(tracks.map((t) => [t.id, t.title]))}
    />
  );
}

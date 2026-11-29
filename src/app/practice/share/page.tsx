import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import { MODE_LABEL, parseShare, shareQuery, TRACK_LABEL } from "@/lib/practice/share";

type Search = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const result = parseShare(await searchParams);
  if (!result) return { title: "Shared result", robots: { index: false } };
  const title = `${result.score}% on ${TRACK_LABEL[result.track]}`;
  const image = { url: `/practice/share/card?${shareQuery(result)}`, width: 1200, height: 630 };
  return {
    title,
    robots: { index: false },
    openGraph: { title, images: [image] },
    twitter: { card: "summary_large_image", title, images: [image.url] },
  };
}

export default async function SharePage({ searchParams }: { searchParams: Search }) {
  const result = parseShare(await searchParams);
  return (
    <div className="max-w-3xl">
      <PageHeader eyebrow="Shared result" title={result ? "A practice result" : "Nothing to show"}>
        {result
          ? "Shared by a learner. Results travel in the link and are not verified."
          : "This link does not carry a result."}
      </PageHeader>
      {result && (
        <Image
          src={`/practice/share/card?${shareQuery(result)}`}
          alt={`${MODE_LABEL[result.mode]}, ${TRACK_LABEL[result.track]}: ${result.score} percent, ${result.correct} of ${result.total} correct, ${result.points} points.`}
          width={1200}
          height={630}
          unoptimized
          loading="eager"
          fetchPriority="high"
          className="border-line h-auto w-full rounded-lg border"
        />
      )}
      <Button asChild className="mt-4">
        <Link href="/practice/mcq" className="no-underline">
          Try it yourself <ArrowRight size={16} aria-hidden />
        </Link>
      </Button>
    </div>
  );
}

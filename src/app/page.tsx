import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Eye } from "@/components/landing/eye";
import { BrandWord } from "@/components/alive/brand-word";
import { Space } from "@/components/landing/space";

/**
 * Split hero: the name, one short description and one way in on the left, the eye on the right.
 * `data-landing` lets the hero run edge to edge (globals.css); its colors follow the theme.
 */
export default function Home() {
  return (
    <div
      data-landing
      className="relative flex min-h-[calc(100dvh-6.25rem)] items-center bg-[radial-gradient(ellipse_at_72%_50%,var(--hero-glow)_0%,var(--surface-0)_62%)] px-4 py-12 lg:min-h-[calc(100dvh-3.5rem)]"
    >
      <Space />
      <div className="relative mx-auto grid w-full max-w-[76rem] items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <h1
            aria-label="DataPath"
            className="text-ink m-0 text-[clamp(3rem,1.8rem+5vw,5.5rem)] leading-none font-extrabold"
          >
            <BrandWord split />
          </h1>
          <p className="text-ink-secondary mt-5 mb-8 max-w-[38ch] text-lg">
            Learn data concepts from the complete fundamentals to the edge.
          </p>
          <Link
            href="/foundations"
            className="pulse-glow bg-accent text-accent-ink inline-flex h-14 items-center gap-3 rounded-md px-8 text-lg font-semibold no-underline transition-transform hover:scale-105"
          >
            Start your journey <ArrowRight size={20} aria-hidden />
          </Link>
        </div>
        <Eye />
      </div>
    </div>
  );
}

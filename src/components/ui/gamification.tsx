import Link from "next/link";
import { BookOpen, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

/** A node in a skill tree. An unpublished one says so in text, never by style alone. */
export function SkillNode({
  href,
  title,
  published,
  step,
  track,
}: {
  href: string;
  title: string;
  published: boolean;
  step: number;
  track: "ds" | "de" | "fnd";
}) {
  const Icon = published ? BookOpen : Circle;
  return (
    <Link
      href={href}
      className={cn(
        "group bg-surface-1 text-ink relative flex items-center gap-3 rounded-lg border px-4 py-3 no-underline transition-[border-color,transform] duration-150 hover:-translate-y-0.5",
        published ? "border-line hover:border-ink-muted" : "border-line border-dashed opacity-75",
      )}
    >
      <span
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-full border",
          { ds: "border-ds/50", de: "border-de/50", fnd: "border-fnd/50" }[track],
        )}
        aria-hidden
      >
        <Icon size={15} strokeWidth={2} className={published ? "text-ink-secondary" : "text-ink-muted"} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm leading-snug font-semibold">{title}</span>
        <span className="text-ink-muted block font-mono text-[11px]">
          Step {step}
          {!published && " · Coming soon"}
        </span>
      </span>
      <span
        aria-hidden
        className="border-accent/60 text-accent group-hover:bg-accent group-hover:text-accent-ink hidden shrink-0 rounded-md border px-4 py-1.5 text-xs font-semibold transition-colors sm:inline"
      >
        {published ? "Start" : "Preview"}
      </span>
    </Link>
  );
}

/** 1–5 rating as five segments with the number printed: the number carries the meaning. */
export function RatingBar({ value, label }: { value: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-2" aria-label={`${label}: ${value} out of 5`}>
      <span aria-hidden className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className={cn("h-2 w-3 rounded-[2px]", i <= value ? "bg-ink-secondary" : "bg-surface-3")}
          />
        ))}
      </span>
      <span className="text-ink-secondary font-mono text-xs tabular-nums">{value}</span>
    </span>
  );
}

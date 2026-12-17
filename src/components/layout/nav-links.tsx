"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV = [
  ["/foundations", "Foundations", "fnd"],
  ["/tracks/data-scientist", "Data Scientist", "ds"],
  ["/tracks/data-engineer", "Data Engineer", "de"],
  ["/practice", "Practice", null],
  ["/roadmap", "Roadmap", null],
] as const;

const TRACK_PREFIX: Record<string, string> = {
  fnd: "/foundations",
  ds: "/data-scientist",
  de: "/data-engineer",
};

export function NavLinks({ className }: { className?: string }) {
  const path = usePathname();
  return (
    <nav aria-label="Main" className={className}>
      <ul className="m-0 flex list-none gap-1 p-0 whitespace-nowrap">
        {NAV.map(([href, label, track]) => {
          const active =
            path === href ||
            path.startsWith(`${href}/`) ||
            (track !== null && path.startsWith(TRACK_PREFIX[track]!));
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex h-9 items-center rounded-md px-3 text-sm no-underline transition-colors",
                  active
                    ? "text-ink after:bg-accent font-semibold after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:shadow-[0_0_10px_1px_var(--accent)]"
                    : "text-ink-secondary hover:text-ink",
                )}
              >
                {track && (
                  <span
                    aria-hidden
                    className={cn(
                      "mr-2 size-1.5 rounded-full",
                      { fnd: "bg-fnd", ds: "bg-ds", de: "bg-de" }[track],
                    )}
                  />
                )}
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";
import { CommandPalette } from "./command-palette";
import { NavLinks } from "./nav-links";

/** Brand mark: a tiny scatter-to-line glyph (data observatory). */
function Mark() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden className="shrink-0">
      <rect
        x="0.5"
        y="0.5"
        width="21"
        height="21"
        rx="6"
        fill="var(--surface-2)"
        stroke="var(--line-border)"
      />
      <path d="M4 16 L18 6" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" />
      {[
        [6, 13.5],
        [9, 13],
        [11, 10.5],
        [14, 9.5],
        [16, 6.8],
      ].map(([x, y]) => (
        <circle key={`${x}`} cx={x} cy={y} r="1.3" fill="var(--ink-secondary)" />
      ))}
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header className="border-line sticky top-0 z-40 border-b bg-[color-mix(in_oklab,var(--surface-0)_82%,transparent)] backdrop-blur-md">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="mx-auto flex h-14 max-w-[76rem] items-center gap-4 px-4">
        <Link
          href="/"
          className="font-display text-ink flex items-center gap-2 text-[17px] font-bold no-underline"
        >
          <Mark />
          DataPath
        </Link>
        <NavLinks className="hidden lg:flex" />
        <div className="ml-auto flex items-center gap-2">
          <CommandPalette />
          <ThemeToggle />
          <Link
            href="/login"
            className="text-ink-secondary hover:bg-surface-3 hover:text-ink hidden h-9 items-center rounded-md px-3 text-sm whitespace-nowrap no-underline sm:inline-flex"
          >
            Sign in
          </Link>
        </div>
      </div>
      <NavLinks className="flex overflow-x-auto [mask-image:linear-gradient(to_right,black_88%,transparent)] pb-2 pl-4 lg:hidden [&>ul]:pr-14" />
    </header>
  );
}

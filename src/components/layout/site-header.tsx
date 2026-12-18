import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";
import { EyeMark } from "@/components/alive/eye-mark";
import { BrandWord } from "@/components/alive/brand-word";
import { MotionToggle } from "@/components/alive/motion-toggle";
import { CommandPalette } from "./command-palette";
import { NavLinks } from "./nav-links";

export function SiteHeader() {
  return (
    <header className="flow-line border-line sticky top-0 z-40 border-b bg-[color-mix(in_oklab,var(--surface-0)_82%,transparent)] shadow-[0_1px_24px_-10px_var(--accent)] backdrop-blur-md">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="mx-auto flex h-14 max-w-[76rem] items-center gap-4 px-4">
        <Link
          href="/"
          aria-label="DataPath"
          className="font-display text-ink flex items-center gap-2 text-[17px] font-bold no-underline"
        >
          <EyeMark />
          <BrandWord />
        </Link>
        <NavLinks className="hidden lg:flex" />
        <div className="ml-auto flex items-center gap-2">
          <CommandPalette />
          <MotionToggle />
          <ThemeToggle />
        </div>
      </div>
      <NavLinks className="flex overflow-x-auto [mask-image:linear-gradient(to_right,black_88%,transparent)] pb-2 pl-4 lg:hidden [&>ul]:pr-14" />
    </header>
  );
}

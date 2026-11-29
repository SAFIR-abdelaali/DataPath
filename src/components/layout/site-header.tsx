import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";

const NAV = [
  ["/foundations", "Foundations"],
  ["/tracks/data-scientist", "Data Scientist"],
  ["/tracks/data-engineer", "Data Engineer"],
  ["/practice", "Practice"],
  ["/roadmap", "Roadmap"],
  ["/search", "Search"],
  ["/dashboard", "Dashboard"],
] as const;

export function SiteHeader() {
  return (
    <header className="site-header">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Link href="/" className="brand">
        DataPath
      </Link>
      <nav aria-label="Main">
        <ul>
          {NAV.map(([href, label]) => (
            <li key={href}>
              <Link href={href}>{label}</Link>
            </li>
          ))}
          <li>
            <Link href="/login">Sign in</Link>
          </li>
        </ul>
      </nav>
      <div className="ml-auto">
        <ThemeToggle />
      </div>
    </header>
  );
}

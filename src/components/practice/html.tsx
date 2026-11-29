import { cn } from "@/lib/utils";

/**
 * Text rendered from repo-authored Markdown at build time (src/lib/content/practice.ts), where raw
 * HTML in the source is dropped. Never pass anything a user typed.
 */
export function Html({
  html,
  as: Tag = "div",
  className,
  id,
}: {
  html: string;
  as?: "div" | "span";
  className?: string;
  id?: string;
}) {
  return (
    <Tag
      id={id}
      className={cn("[&_.katex-display]:overflow-x-auto [&_p]:my-1", className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** The words of a rendered snippet, for accessible names. */
export const plainText = (html: string) =>
  html
    // KaTeX prints each formula twice; keep only the visual copy
    .replace(/<math[\s\S]*?<\/math>/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/&#x3C;|&lt;/g, "<")
    .replace(/&#x26;|&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

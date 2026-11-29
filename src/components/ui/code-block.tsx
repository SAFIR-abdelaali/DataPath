import { CopyButton } from "@/components/module/copy-button";

/** Static notation or schema snippets. DataPath teaches concepts, so there is no run button. */
export function CodeBlock({ code, label }: { code: string; label: string }) {
  return (
    <figure className="border-line bg-surface-1 m-0 rounded-lg border">
      <figcaption className="border-line text-ink-muted flex items-center justify-between gap-3 border-b px-4 py-1.5 font-mono text-xs">
        {label}
        <CopyButton text={code} label="Copy" />
      </figcaption>
      <pre className="m-0 overflow-x-auto p-4 font-mono text-sm leading-relaxed" tabIndex={0}>
        {code}
      </pre>
    </figure>
  );
}

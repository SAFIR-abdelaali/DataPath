"use client";
import { Copy } from "lucide-react";
import { toast } from "sonner";

export function CopyButton({ text, label }: { text: string; label: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard.writeText(text).then(
          () => toast.success("Copied to clipboard"),
          () => toast.error("Copying is blocked in this browser"),
        );
      }}
      className="text-ink-muted hover:bg-surface-3 hover:text-ink inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs"
    >
      <Copy size={14} aria-hidden /> {label}
    </button>
  );
}

"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { Search, BookOpen, Boxes, Hash } from "lucide-react";
import type { AnyOrama } from "@orama/orama";
import { Dialog, DialogContent } from "@/components/ui/primitives";
import type { SearchDoc } from "@/lib/search";

const ICON = { module: BookOpen, model: Boxes, definition: Hash } as const;

/** ⌘K / Ctrl+K palette over the static search index (loaded lazily on first open). */
export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchDoc[]>([]);
  const db = useRef<AnyOrama | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const ensureIndex = useCallback(async () => {
    if (db.current) return db.current;
    const { create, insertMultiple } = await import("@orama/orama");
    const docs = (await (await fetch("/search-index.json")).json()) as SearchDoc[];
    const orama = create({
      schema: { id: "string", kind: "string", title: "string", body: "string", href: "string" } as const,
    });
    await insertMultiple(orama, docs);
    db.current = orama;
    return orama;
  }, []);

  useEffect(() => {
    if (!open || !query.trim()) return;
    let cancelled = false;
    void (async () => {
      const orama = await ensureIndex();
      const { search } = await import("@orama/orama");
      const res = await search(orama, {
        term: query,
        properties: ["title", "body"],
        boost: { title: 3 },
        limit: 12,
        tolerance: 1,
      });
      if (!cancelled) setHits(res.hits.map((h) => h.document as unknown as SearchDoc));
    })();
    return () => {
      cancelled = true;
    };
  }, [open, query, ensureIndex]);

  const go = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="border-line bg-surface-1 text-ink-muted hover:text-ink inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm"
        aria-keyshortcuts="Control+K Meta+K"
      >
        <Search size={15} aria-hidden />
        <span className="sr-only sm:not-sr-only">Search</span>
        <kbd aria-hidden className="border-line hidden rounded border px-1.5 font-mono text-[10px] xl:inline">
          Ctrl K
        </kbd>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title="Search DataPath" className="p-0 pt-4 [&>h2]:px-4">
          <Command shouldFilter={false} label="Search modules, models and definitions" className="mt-3">
            <div className="border-line flex items-center gap-2 border-y px-4">
              <Search size={16} className="text-ink-muted" aria-hidden />
              <Command.Input
                value={query}
                onValueChange={setQuery}
                placeholder="Try: bias-variance, XGBoost, watermark…"
                className="text-ink placeholder:text-ink-muted h-12 w-full bg-transparent text-sm outline-none"
              />
            </div>
            <Command.List className="max-h-[50vh] overflow-y-auto p-2">
              <Command.Empty className="text-ink-muted px-3 py-6 text-center text-sm">
                {query ? "No results." : "Type to search modules, models and definitions."}
              </Command.Empty>
              {hits.map((h) => {
                const Icon = ICON[h.kind];
                return (
                  <Command.Item
                    key={h.id}
                    value={h.id}
                    onSelect={() => go(h.href)}
                    className="data-[selected=true]:bg-surface-3 flex cursor-pointer items-start gap-3 rounded-md px-3 py-2 text-sm"
                  >
                    <Icon size={16} className="text-ink-muted mt-0.5 shrink-0" aria-hidden />
                    <span className="min-w-0">
                      <span className="text-ink block font-medium">{h.title}</span>
                      <span className="text-ink-muted block truncate text-xs">{h.body}</span>
                    </span>
                    <span className="text-ink-muted ml-auto shrink-0 font-mono text-[10px] uppercase">
                      {h.kind}
                    </span>
                  </Command.Item>
                );
              })}
            </Command.List>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}

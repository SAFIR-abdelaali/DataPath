"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { create, insertMultiple, search, type AnyOrama } from "@orama/orama";
import { BookOpen, Boxes, Hash, Search } from "lucide-react";
import { Badge } from "@/components/ui/badges";
import type { SearchDoc } from "@/lib/search";

const ICON = { module: BookOpen, model: Boxes, definition: Hash } as const;

export function SearchClient() {
  const [db, setDb] = useState<AnyOrama | null>(null);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchDoc[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const docs = (await (await fetch("/search-index.json")).json()) as SearchDoc[];
      const orama = create({
        schema: { id: "string", kind: "string", title: "string", body: "string", href: "string" } as const,
      });
      await insertMultiple(orama, docs);
      if (!cancelled) setDb(orama);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!db || !query.trim()) return;
    let cancelled = false;
    void (async () => {
      const res = await search(db, {
        term: query,
        properties: ["title", "body"],
        boost: { title: 3 },
        limit: 20,
        tolerance: 1,
      });
      if (!cancelled) setHits(res.hits.map((h) => h.document as unknown as SearchDoc));
    })();
    return () => {
      cancelled = true;
    };
  }, [db, query]);

  const shown = query.trim() ? hits : [];
  return (
    <div className="max-w-3xl">
      <label htmlFor="q" className="text-ink-secondary mb-1 block text-sm">
        Search modules, definitions and models
      </label>
      <div className="border-line bg-surface-1 focus-within:border-accent flex items-center gap-3 rounded-md border px-3">
        <Search size={18} className="text-ink-muted" aria-hidden />
        <input
          id="q"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. gradient boosting, entropy, idempotency"
          className="text-ink placeholder:text-ink-muted h-12 w-full bg-transparent outline-none"
        />
      </div>
      <p className="text-ink-muted text-sm" aria-live="polite">
        {!db ? "Loading index…" : query.trim() ? `${shown.length} results` : "Type to search"}
      </p>
      <ul className="m-0 grid list-none gap-2 p-0">
        {shown.map((h) => {
          const Icon = ICON[h.kind];
          return (
            <li key={h.id} className="border-line bg-surface-1 flex gap-3 rounded-md border p-3">
              <Icon size={16} className="text-ink-muted mt-1 shrink-0" aria-hidden />
              <div className="min-w-0 flex-1">
                <Link href={h.href} className="font-medium">
                  {h.title}
                </Link>
                <p className="text-ink-secondary m-0 truncate text-sm">{h.body.slice(0, 160)}</p>
              </div>
              <Badge className="h-fit">{h.kind}</Badge>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

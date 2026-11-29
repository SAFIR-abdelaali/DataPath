"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { create, insertMultiple, search, type AnyOrama } from "@orama/orama";
import type { SearchDoc } from "@/lib/search";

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
    <div>
      <label htmlFor="q">Search modules, definitions and models</label>
      <br />
      <input
        id="q"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="e.g. gradient boosting, entropy, idempotency"
        style={{ width: "100%", maxWidth: "32rem", padding: "0.5rem" }}
      />
      <p className="muted" aria-live="polite">
        {!db ? "Loading index…" : query.trim() ? `${shown.length} results` : "Type to search"}
      </p>
      <ul>
        {shown.map((h) => (
          <li key={h.id}>
            <Link href={h.href}>{h.title}</Link> <span className="badge">{h.kind}</span>
            <div className="muted">{h.body.slice(0, 160)}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

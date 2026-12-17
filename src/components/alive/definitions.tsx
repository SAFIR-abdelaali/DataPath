"use client";
import { useState, type ReactNode } from "react";
import { Eye, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Key definitions that can turn into a self-test: hide the answers, recall one, then reveal it. */
export function Definitions({ items }: { items: { key: string; term: ReactNode; body: ReactNode }[] }) {
  const [testing, setTesting] = useState(false);
  const [shown, setShown] = useState<string[]>([]);
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          size="sm"
          aria-pressed={testing}
          onClick={() => {
            setTesting((t) => !t);
            setShown([]);
          }}
        >
          <Shuffle size={14} aria-hidden /> {testing ? "Show all answers" : "Test yourself"}
        </Button>
        {testing && (
          <p className="text-ink-secondary m-0 text-sm">
            Say each meaning in your own words, then reveal it.
          </p>
        )}
      </div>
      <dl className="m-0 grid gap-3 xl:grid-cols-2">
        {items.map(({ key, term, body }) => (
          <div key={key} className="border-line bg-surface-1 rounded-lg border p-4">
            <dt className="font-display font-semibold">{term}</dt>
            {testing && !shown.includes(key) ? (
              <dd className="m-0 mt-2">
                <Button variant="ghost" size="sm" onClick={() => setShown((s) => [...s, key])}>
                  <Eye size={14} aria-hidden /> Reveal
                </Button>
              </dd>
            ) : (
              <dd className="reveal-in m-0 text-sm">{body}</dd>
            )}
          </div>
        ))}
      </dl>
    </>
  );
}

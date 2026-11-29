"use client";
import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TocItem {
  id: string;
  text: string;
  children?: { id: string; text: string }[];
}

/** Id of the last section whose top has passed under the header. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string>(ids[0] ?? "");
  const key = ids.join("|");
  useEffect(() => {
    const list = key.split("|");
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = list[0] ?? "";
      for (const id of list) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [key]);
  return active;
}

function List({ items, active, onPick }: { items: TocItem[]; active: string; onPick?: () => void }) {
  const link = (id: string, text: string, sub: boolean) => (
    <a
      href={`#${id}`}
      onClick={onPick}
      aria-current={active === id ? "location" : undefined}
      className={cn(
        "block border-l-2 py-1 leading-snug no-underline transition-colors",
        sub ? "pl-6 text-[13px]" : "pl-3 text-sm",
        active === id ? "border-accent text-ink font-medium" : "text-ink-muted hover:text-ink border-line",
      )}
    >
      {text}
    </a>
  );
  return (
    <ul className="m-0 list-none p-0">
      {items.map((it) => (
        <li key={it.id}>
          {link(it.id, it.text, false)}
          {it.children && it.children.length > 0 && (
            <ul className="m-0 list-none p-0">
              {it.children.map((c) => (
                <li key={c.id}>{link(c.id, c.text, true)}</li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}

const flatten = (items: TocItem[]) => items.flatMap((i) => [i.id, ...(i.children ?? []).map((c) => c.id)]);

/** Sticky sidebar on wide screens. */
export function TocSidebar({ items }: { items: TocItem[] }) {
  const active = useActiveSection(flatten(items));
  return (
    <nav aria-label="On this page" className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pb-4">
      <p className="text-ink-muted m-0 mb-2 font-mono text-[11px] tracking-widest uppercase">On this page</p>
      <List items={items} active={active} />
    </nav>
  );
}

/** Collapsible contents for narrow screens. */
export function TocCollapsible({ items }: { items: TocItem[] }) {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(flatten(items));
  return (
    <nav aria-label="On this page" className="border-line bg-surface-1 my-4 rounded-lg border">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="text-ink flex w-full items-center justify-between px-4 py-3 text-sm font-medium"
      >
        On this page
        <ChevronDown size={16} aria-hidden className={cn("transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="px-4 pb-3">
          <List items={items} active={active} onPick={() => setOpen(false)} />
        </div>
      )}
    </nav>
  );
}

"use client";
import { useSyncExternalStore } from "react";
import { Dialog, DialogContent } from "@/components/ui/primitives";

const KEY = "datapath:shortcuts";
const EVENT = "datapath:shortcuts-changed";

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}
function enabled() {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

/** Single-key shortcuts can be switched off: they can misfire with speech input (WCAG 2.1.4). */
export const useShortcutsEnabled = () => useSyncExternalStore(subscribe, enabled, () => true);

function setEnabled(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
    window.dispatchEvent(new Event(EVENT));
  } catch {
    // storage blocked: the default stays
  }
}

const ROWS: [string, string][] = [
  ["1 to 8", "Pick that option (toggles it when several apply)"],
  ["Enter", "Submit your answer"],
  ["Alt + ↑ / ↓", "Move an item in an ordering question"],
  ["N", "Next question"],
  ["F", "Flag this question"],
  ["?", "Show this help"],
];

export function ShortcutsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const on = useShortcutsEnabled();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Keyboard shortcuts" className="max-w-md">
        <dl className="my-3 grid grid-cols-[max-content_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
          {ROWS.map(([key, what]) => (
            <div key={key} className="contents">
              <dt>
                <kbd className="border-line bg-surface-3 rounded border px-1.5 py-0.5 font-mono text-xs">
                  {key}
                </kbd>
              </dt>
              <dd className="text-ink-secondary m-0">{what}</dd>
            </div>
          ))}
        </dl>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            role="switch"
            checked={on}
            onChange={(e) => setEnabled(e.target.checked)}
            className="accent-[var(--accent)]"
          />
          Single-key shortcuts (numbers, N, F and ?)
        </label>
      </DialogContent>
    </Dialog>
  );
}

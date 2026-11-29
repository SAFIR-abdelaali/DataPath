import { Check, Circle, CircleDot, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { LEVEL_NAMES } from "@/lib/utils";

export function Badge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "border-line text-ink-secondary inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium",
        className,
      )}
      {...props}
    />
  );
}

/** Level shown as a stepped glyph + number + name, never by color alone. */
export function LevelBadge({ level, compact = false }: { level: number; compact?: boolean }) {
  return (
    <span
      className="border-line bg-surface-2 text-ink-secondary inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-xs"
      title={`Level ${level}: ${LEVEL_NAMES[level]}`}
    >
      <span aria-hidden className="flex items-end gap-px">
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={cn("w-[3px] rounded-[1px]", i <= level ? "bg-ink-secondary" : "bg-line")}
            style={{ height: 4 + i * 2.5 }}
          />
        ))}
      </span>
      L{level}
      {!compact && <span className="font-sans">{LEVEL_NAMES[level]}</span>}
    </span>
  );
}

export type NodeState = "locked" | "available" | "in_progress" | "completed" | "planned";
export const STATE_META: Record<NodeState, { label: string; Icon: typeof Lock; cls: string }> = {
  locked: { label: "Locked", Icon: Lock, cls: "text-ink-muted" },
  planned: { label: "Coming soon", Icon: Circle, cls: "text-ink-muted" },
  available: { label: "Available", Icon: Circle, cls: "text-ink-secondary" },
  in_progress: { label: "In progress", Icon: CircleDot, cls: "text-accent" },
  completed: { label: "Completed", Icon: Check, cls: "text-good" },
};

export function StateBadge({ state }: { state: NodeState }) {
  const { label, Icon, cls } = STATE_META[state];
  return (
    <Badge className={cls}>
      <Icon size={12} strokeWidth={2} aria-hidden />
      {label}
    </Badge>
  );
}

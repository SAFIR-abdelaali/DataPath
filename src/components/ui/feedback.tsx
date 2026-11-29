import { AlertTriangle, Info, Lightbulb, BookOpen, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function Skeleton({ className, ...p }: React.ComponentProps<"div">) {
  return <div aria-hidden className={cn("bg-surface-3 animate-pulse rounded-md", className)} {...p} />;
}

export function EmptyState({
  icon: Icon = BookOpen,
  title,
  children,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="border-line bg-surface-1 flex flex-col items-center gap-2 rounded-lg border border-dashed px-6 py-10 text-center">
      <Icon size={28} strokeWidth={1.5} className="text-ink-muted" aria-hidden />
      <p className="font-display m-0 text-lg font-semibold">{title}</p>
      {children && <div className="text-ink-secondary max-w-md text-sm">{children}</div>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

const CALLOUT: Record<string, { Icon: LucideIcon; label: string; cls: string }> = {
  note: { Icon: Info, label: "Note", cls: "border-l-[var(--series-1)]" },
  tip: { Icon: Lightbulb, label: "Tip", cls: "border-l-accent" },
  warning: { Icon: AlertTriangle, label: "Watch out", cls: "border-l-warning" },
  definition: { Icon: BookOpen, label: "Definition", cls: "border-l-ink-secondary" },
};

export function Callout({
  kind = "note",
  title,
  children,
}: {
  kind?: "note" | "tip" | "warning" | "definition";
  title?: string;
  children: React.ReactNode;
}) {
  const { Icon, label, cls } = CALLOUT[kind]!;
  return (
    <aside
      role="note"
      className={cn("border-line bg-surface-1 my-5 rounded-md border border-l-4 px-4 py-3", cls)}
    >
      <p className="text-ink m-0 mb-1 flex items-center gap-2 text-sm font-semibold">
        <Icon size={16} aria-hidden /> {title ?? label}
      </p>
      <div className="text-ink-secondary text-sm [&>p]:my-1">{children}</div>
    </aside>
  );
}

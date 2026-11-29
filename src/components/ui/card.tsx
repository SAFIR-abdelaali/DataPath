import { cn } from "@/lib/utils";

type Accent = "ds" | "de" | "fnd" | "none";
const ACCENT: Record<Accent, string> = {
  ds: "before:bg-ds",
  de: "before:bg-de",
  fnd: "before:bg-fnd",
  none: "before:hidden",
};

/**
 * Data-native surface: hairline border, optional grid texture and a 2px track accent rule
 * on the left edge (identity, never data).
 */
export function Card({
  className,
  accent = "none",
  grid = false,
  ...props
}: React.ComponentProps<"div"> & { accent?: Accent; grid?: boolean }) {
  return (
    <div
      className={cn(
        "border-line bg-surface-1 relative overflow-hidden rounded-lg border p-5",
        "before:absolute before:inset-y-3 before:left-0 before:w-0.5 before:rounded-full",
        ACCENT[accent],
        grid &&
          "bg-[linear-gradient(var(--line-grid)_1px,transparent_1px),linear-gradient(90deg,var(--line-grid)_1px,transparent_1px)] bg-[size:24px_24px]",
        className,
      )}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return <h3 className={cn("font-display mt-0 mb-1 text-lg font-semibold", className)} {...props} />;
}

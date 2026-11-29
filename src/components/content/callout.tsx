import type { ReactNode } from "react";

export function Callout({
  kind = "note",
  children,
}: {
  kind?: "note" | "warning" | "tip";
  children: ReactNode;
}) {
  return (
    <aside className={`callout callout-${kind}`} role="note">
      {children}
    </aside>
  );
}

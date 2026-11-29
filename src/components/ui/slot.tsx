import { cloneElement, isValidElement, type ReactElement } from "react";
import { cn } from "@/lib/utils";

/** Minimal Slot: merges className and props onto its single child (for `asChild` patterns). */
export function Slot({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLElement> & { children?: React.ReactNode }) {
  if (!isValidElement(children)) return null;
  const child = children as ReactElement<{ className?: string }>;
  return cloneElement(child, { ...props, className: cn(className, child.props.className) } as never);
}

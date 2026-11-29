"use client";
// Radix-based primitives styled with DataPath tokens: Tabs, Tooltip, Dialog, Popover.
import * as TabsP from "@radix-ui/react-tabs";
import * as TooltipP from "@radix-ui/react-tooltip";
import * as DialogP from "@radix-ui/react-dialog";
import * as PopoverP from "@radix-ui/react-popover";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

// ---------- Tabs ----------
export const Tabs = TabsP.Root;
export function TabsList({ className, ...p }: TabsP.TabsListProps) {
  return (
    <TabsP.List
      className={cn("border-line bg-surface-1 inline-flex gap-1 rounded-md border p-1", className)}
      {...p}
    />
  );
}
export function TabsTrigger({ className, ...p }: TabsP.TabsTriggerProps) {
  return (
    <TabsP.Trigger
      className={cn(
        "text-ink-secondary hover:text-ink data-[state=active]:bg-surface-3 data-[state=active]:text-ink rounded px-3 py-1.5 text-sm transition-colors",
        className,
      )}
      {...p}
    />
  );
}
export const TabsContent = TabsP.Content;

// ---------- Tooltip ----------
export const TooltipProvider = TooltipP.Provider;
export function Tooltip({ content, children }: { content: React.ReactNode; children: React.ReactNode }) {
  return (
    <TooltipP.Root delayDuration={250}>
      <TooltipP.Trigger asChild>{children}</TooltipP.Trigger>
      <TooltipP.Portal>
        <TooltipP.Content
          sideOffset={6}
          className="border-line bg-surface-2 text-ink z-50 max-w-xs rounded-md border px-2.5 py-1.5 text-xs shadow-lg"
        >
          {content}
          <TooltipP.Arrow className="fill-[var(--surface-2)]" />
        </TooltipP.Content>
      </TooltipP.Portal>
    </TooltipP.Root>
  );
}

// ---------- Dialog ----------
export const Dialog = DialogP.Root;
export const DialogTrigger = DialogP.Trigger;
export function DialogContent({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <DialogP.Portal>
      <DialogP.Overlay className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm data-[state=open]:animate-[fade-in_160ms_ease-out]" />
      <DialogP.Content
        className={cn(
          "border-line bg-surface-2 fixed top-[12vh] left-1/2 z-50 w-[min(92vw,40rem)] -translate-x-1/2 rounded-lg border p-5 shadow-2xl",
          className,
        )}
      >
        <DialogP.Title className="font-display m-0 text-lg font-semibold">{title}</DialogP.Title>
        {description ? (
          <DialogP.Description className="text-ink-secondary mt-1 text-sm">{description}</DialogP.Description>
        ) : (
          <DialogP.Description className="sr-only">{title}</DialogP.Description>
        )}
        {children}
        <DialogP.Close
          className="text-ink-muted hover:bg-surface-3 hover:text-ink absolute top-3 right-3 inline-flex size-8 items-center justify-center rounded-md"
          aria-label="Close"
        >
          <X size={16} aria-hidden />
        </DialogP.Close>
      </DialogP.Content>
    </DialogP.Portal>
  );
}

// ---------- Popover ----------
export const Popover = PopoverP.Root;
export const PopoverTrigger = PopoverP.Trigger;
export function PopoverContent({ className, ...p }: PopoverP.PopoverContentProps) {
  return (
    <PopoverP.Portal>
      <PopoverP.Content
        sideOffset={8}
        className={cn(
          "border-line bg-surface-2 z-50 w-72 rounded-lg border p-4 text-sm shadow-xl",
          className,
        )}
        {...p}
      />
    </PopoverP.Portal>
  );
}

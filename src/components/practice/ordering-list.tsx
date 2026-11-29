"use client";
import { useRef, useState } from "react";
import { Reorder, useDragControls, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import type { PracticeOption } from "@/lib/practice/question";
import { Html, plainText } from "./html";
import { spring } from "@/styles/motion";

const iconButton =
  "text-ink-secondary hover:bg-surface-3 hover:text-ink inline-flex size-9 items-center justify-center rounded-md aria-disabled:opacity-30";

function Item({
  option,
  position,
  total,
  onMove,
}: {
  option: PracticeOption;
  position: number;
  total: number;
  onMove: (to: number, from: HTMLElement) => void;
}) {
  const controls = useDragControls();
  const reduced = useReducedMotion() ?? false;
  const name = plainText(option.html);
  return (
    <Reorder.Item
      value={option.id}
      dragListener={false}
      dragControls={controls}
      transition={reduced ? { duration: 0 } : spring.snappy}
      className="border-line bg-surface-1 relative flex items-center gap-2 rounded-md border py-1.5 pr-1.5 pl-1"
      onKeyDown={(e) => {
        if (!e.altKey || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
        e.preventDefault();
        onMove(position + (e.key === "ArrowUp" ? -1 : 1), e.target as HTMLElement);
      }}
    >
      <span
        aria-hidden
        onPointerDown={(e) => controls.start(e)}
        className="text-ink-muted inline-flex size-9 shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing"
      >
        <GripVertical size={16} />
      </span>
      <span className="text-ink-muted w-5 shrink-0 font-mono text-xs tabular-nums">{position + 1}.</span>
      <Html html={option.html} className="min-w-0 flex-1 text-sm" />
      <button
        type="button"
        className={iconButton}
        aria-label={`Move up: ${name}`}
        aria-disabled={position === 0}
        onClick={(e) => onMove(position - 1, e.currentTarget)}
      >
        <ArrowUp size={16} aria-hidden />
      </button>
      <button
        type="button"
        className={iconButton}
        aria-label={`Move down: ${name}`}
        aria-disabled={position === total - 1}
        onClick={(e) => onMove(position + 1, e.currentTarget)}
      >
        <ArrowDown size={16} aria-hidden />
      </button>
    </Reorder.Item>
  );
}

/** Reorder by dragging the grip, with the arrow buttons, or with Alt + up / down. */
export function OrderingList({
  options,
  order,
  onChange,
  labelledBy,
}: {
  options: PracticeOption[];
  order: string[];
  onChange: (order: string[]) => void;
  labelledBy: string;
}) {
  const [announcement, setAnnouncement] = useState("");
  const list = useRef<HTMLDivElement>(null);

  function move(id: string, to: number, focused: HTMLElement) {
    const from = order.indexOf(id);
    if (to < 0 || to >= order.length || to === from) return;
    const next = [...order];
    next.splice(from, 1);
    next.splice(to, 0, id);
    onChange(next);
    const option = options.find((o) => o.id === id)!;
    setAnnouncement(`Moved ${plainText(option.html)} to position ${to + 1} of ${order.length}.`);
    // moving a node in the DOM drops its focus, so put it back
    requestAnimationFrame(() => focused.focus());
  }

  return (
    <div ref={list}>
      <p className="text-ink-muted mt-0 mb-2 text-xs">
        Drag the grip or use the arrows. Keyboard: focus an arrow, then Alt + ↑ / ↓.
      </p>
      <Reorder.Group
        axis="y"
        values={order}
        onReorder={onChange}
        aria-labelledby={labelledBy}
        className="m-0 grid list-none gap-2 p-0"
      >
        {order.map((id, i) => (
          <Item
            key={id}
            option={options.find((o) => o.id === id)!}
            position={i}
            total={order.length}
            onMove={(to, focused) => move(id, to, focused)}
          />
        ))}
      </Reorder.Group>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}

"use client";
import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { repoUrl } from "@/lib/site";

const REASONS = [
  ["wrong-answer", "The marked answer seems wrong"],
  ["unclear", "The question is unclear"],
  ["typo", "Typo or formatting problem"],
  ["outdated", "Out of date"],
  ["other", "Something else"],
] as const;

export function FlagDialog({
  questionId,
  open,
  onOpenChange,
}: {
  questionId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [reason, setReason] = useState<string>("unclear");
  const [note, setNote] = useState("");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Flag this question"
        description="Reports go to the project's GitHub issues."
        className="max-w-md"
      >
        <div className="mt-3 grid gap-3">
          <fieldset className="m-0 grid gap-1 border-0 p-0">
            <legend className="text-ink mb-1 p-0 text-sm font-medium">What is wrong?</legend>
            {REASONS.map(([value, label]) => (
              <label key={value} className="flex cursor-pointer items-center gap-2 py-1 text-sm">
                <input
                  type="radio"
                  name="flag-reason"
                  value={value}
                  checked={reason === value}
                  onChange={() => setReason(value)}
                  className="accent-[var(--accent)]"
                />
                {label}
              </label>
            ))}
          </fieldset>
          <label className="grid gap-1 text-sm">
            <span className="text-ink font-medium">Details (optional)</span>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={2000}
              rows={3}
              className="border-line bg-surface-1 text-ink rounded-md border p-2"
            />
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button asChild>
              <a
                href={`${repoUrl}/issues/new?title=${encodeURIComponent(`Question ${questionId}: ${REASONS.find(([v]) => v === reason)![1]}`)}&body=${encodeURIComponent(note.trim())}`}
                target="_blank"
                rel="noopener noreferrer"
                className="no-underline"
                onClick={() => onOpenChange(false)}
              >
                Open a GitHub issue
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

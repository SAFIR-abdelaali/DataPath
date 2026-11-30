"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { flagQuestion, type FlagReason } from "@/lib/progress/practice-store";
import { repoUrl } from "@/lib/site";

const REASONS: [FlagReason, string][] = [
  ["wrong-answer", "The marked answer seems wrong"],
  ["unclear", "The question is unclear"],
  ["typo", "Typo or formatting problem"],
  ["outdated", "Out of date"],
  ["other", "Something else"],
];

export function FlagDialog({
  questionId,
  open,
  onOpenChange,
}: {
  questionId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [reason, setReason] = useState<FlagReason>("unclear");
  const [note, setNote] = useState("");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Flag this question"
        description="Your flag is kept in this browser. To get it fixed, open an issue on GitHub as well."
        className="max-w-md"
      >
        <form
          className="mt-3 grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            flagQuestion(questionId, reason, note.trim());
            setNote("");
            onOpenChange(false);
            toast.success("Question flagged");
          }}
        >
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
          <a
            href={`${repoUrl}/issues/new?title=${encodeURIComponent(`Question ${questionId}: ${REASONS.find(([v]) => v === reason)![1]}`)}&body=${encodeURIComponent(note.trim())}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm"
          >
            Open an issue on GitHub (opens in a new tab)
          </a>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Save flag</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

"use client";
import { Check, CircleDot } from "lucide-react";
import { Badge } from "@/components/ui/badges";
import { currentStep, type StepSpec } from "@/lib/practice/case-session";
import { useCases } from "@/lib/progress/case-store";

/** The learner's state on one case, for the list of cases. */
export function CaseStatus({ caseId, steps }: { caseId: string; steps: StepSpec[] }) {
  const { cases } = useCases();
  const p = cases[caseId];
  if (!p || (!Object.keys(p.steps).length && p.status === "draft")) return null;
  return p.status === "submitted" ? (
    <Badge className="text-good-ink">
      <Check size={12} aria-hidden /> Submitted
    </Badge>
  ) : (
    <Badge className="text-accent">
      <CircleDot size={12} aria-hidden /> In progress, step{" "}
      {Math.min(currentStep(steps, p) + 1, steps.length)} of {steps.length}
    </Badge>
  );
}

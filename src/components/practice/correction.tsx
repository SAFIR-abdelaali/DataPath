import { Check, CircleDashed, X, type LucideIcon } from "lucide-react";
import type { PracticeOption, PracticeQuestion } from "@/lib/practice/question";
import type { McqAnswer } from "@/lib/practice/types";
import { cn } from "@/lib/utils";
import { Html } from "./html";

interface Verdict {
  Icon: LucideIcon;
  label: string;
  tone: string;
}

const good = "border-l-good";
const bad = "border-l-critical";

function choiceVerdict(option: PracticeOption, picked: boolean): Verdict {
  if (option.isCorrect)
    return picked
      ? { Icon: Check, label: "Correct, and you picked it", tone: good }
      : { Icon: CircleDashed, label: "Correct answer you did not pick", tone: good };
  return picked
    ? { Icon: X, label: "Incorrect, and you picked it", tone: bad }
    : { Icon: X, label: "Incorrect", tone: "border-l-line" };
}

function Row({ verdict, option }: { verdict: Verdict; option: PracticeOption }) {
  const { Icon, label, tone } = verdict;
  return (
    <li className={cn("border-line bg-surface-1 rounded-md border border-l-4 px-3 py-2", tone)}>
      <p
        className={cn(
          "m-0 flex items-center gap-1.5 text-xs font-semibold",
          tone === good ? "text-good-ink" : tone === bad ? "text-critical-ink" : "text-ink-muted",
        )}
      >
        <Icon size={14} strokeWidth={2.5} aria-hidden />
        {label}
      </p>
      <Html html={option.html} className="text-ink text-sm font-medium" />
      <Html html={option.explanationHtml} className="text-ink-secondary text-sm" />
    </li>
  );
}

/**
 * Every option with why it is right or wrong, then the overall explanation. Without an answer
 * (reading the bank) the labels say only what is right.
 */
export function Correction({
  question,
  answer,
  heading = "Why",
}: {
  question: Pick<PracticeQuestion, "type" | "options" | "correctOrder" | "explanationHtml">;
  answer: McqAnswer | null | "reading";
  heading?: string;
}) {
  const reading = answer === "reading";
  const picked = answer && !reading && "selected" in answer ? answer.selected : [];
  const given = answer && !reading && "order" in answer ? answer.order : null;
  const ordered =
    question.type === "ordering" && question.correctOrder
      ? question.correctOrder.map((id) => question.options.find((o) => o.id === id)!)
      : null;

  return (
    <div className="grid gap-3">
      {ordered ? (
        <>
          <p className="text-ink m-0 text-sm font-semibold">The correct order</p>
          <ol className="m-0 grid list-none gap-2 p-0">
            {ordered.map((o, i) => {
              const at = given ? given.indexOf(o.id) : -1;
              return (
                <Row
                  key={o.id}
                  option={o}
                  verdict={
                    reading
                      ? { Icon: Check, label: `Step ${i + 1}`, tone: good }
                      : at === i
                        ? { Icon: Check, label: `Step ${i + 1}: you placed it here`, tone: good }
                        : {
                            Icon: X,
                            label:
                              at < 0 ? `Step ${i + 1}` : `Step ${i + 1}: you placed it at position ${at + 1}`,
                            tone: bad,
                          }
                  }
                />
              );
            })}
          </ol>
        </>
      ) : (
        <ul className="m-0 grid list-none gap-2 p-0" aria-label="Every option explained">
          {question.options.map((o) => (
            <Row
              key={o.id}
              option={o}
              verdict={
                reading
                  ? o.isCorrect
                    ? { Icon: Check, label: "Correct", tone: good }
                    : { Icon: X, label: "Incorrect", tone: "border-l-line" }
                  : choiceVerdict(o, picked.includes(o.id))
              }
            />
          ))}
        </ul>
      )}
      <div className="border-line bg-surface-2 rounded-md border px-3 py-2">
        <p className="text-ink m-0 text-xs font-semibold">{heading}</p>
        <Html html={question.explanationHtml} className="text-ink-secondary text-sm" />
      </div>
    </div>
  );
}

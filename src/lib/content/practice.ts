import "server-only";
// Questions prepared for the practice engine: metadata for choosing them, and text rendered to
// HTML at build time so the browser needs no Markdown or math library.
import { toHtml } from "hast-util-to-html";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { getAllModules, getMcqs, getModule, isAuthored, moduleHref } from "./index";
import type { PracticeQuestion, QuestionMeta } from "@/lib/practice/question";
import type { Mcq } from "@content/schema";

// raw HTML in content is dropped: remark-rehype only passes it through when explicitly asked to
const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkRehype)
  .use(rehypeKatex);

/** Repo-authored Markdown to HTML. A single paragraph comes back without its <p> wrapper. */
export function renderMarkdown(markdown: string): string {
  const tree = processor.runSync(processor.parse(markdown));
  const blocks = tree.children.filter((n) => !(n.type === "text" && !n.value.trim()));
  const only = blocks.length === 1 ? blocks[0] : undefined;
  if (only?.type === "element" && only.tagName === "p") {
    return toHtml(only.children);
  }
  // tables can be wider than a phone, so each gets a keyboard-reachable scroll box
  return toHtml(tree)
    .replaceAll(
      "<table>",
      '<div class="overflow-x-auto" role="region" aria-label="Table" tabindex="0"><table>',
    )
    .replaceAll("</table>", "</table></div>");
}

function toMeta(q: Mcq): QuestionMeta {
  const m = getModule(q.moduleId)!;
  return {
    id: q.id,
    moduleId: q.moduleId,
    track: m.track,
    area: m.area,
    level: m.level,
    type: q.type,
    difficulty: q.difficulty,
    tags: q.tags,
    estimatedSeconds: q.estimatedSeconds,
  };
}

const published = () => getAllModules().filter(isAuthored);

export const getQuestionIndex = (): QuestionMeta[] => published().flatMap((m) => getMcqs(m.id).map(toMeta));

export const getPracticeModules = () =>
  published().map((m) => ({
    id: m.id,
    title: m.title,
    track: m.track,
    area: m.area,
    level: m.level,
    href: moduleHref(m),
  }));
export type PracticeModule = ReturnType<typeof getPracticeModules>[number];

export const getPracticeQuestions = (moduleId: string): PracticeQuestion[] =>
  getMcqs(moduleId).map((q) => ({
    ...toMeta(q),
    stemHtml: renderMarkdown(q.stem),
    explanationHtml: renderMarkdown(q.explanation),
    correctOrder: q.correctOrder,
    options: q.options.map((o) => ({
      id: o.id,
      isCorrect: o.isCorrect,
      html: renderMarkdown(o.text),
      explanationHtml: renderMarkdown(o.explanation),
    })),
  }));

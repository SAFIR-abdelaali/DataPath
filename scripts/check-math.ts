// Guards math in content: an unescaped currency "$" silently turns prose into garbled math, and a
// KaTeX syntax error only shows up in the rendered page. Used by validate-content.ts.
import katex from "katex";

const PROSE = /\*\*|[A-Za-z]{4,}\s+[A-Za-z]{3,}\s+[A-Za-z]{2,}/;
const TEXT_COMMAND = /\\(text|textbf|textit|operatorname|mathrm|texttt)\{[^{}]*\}/g;

/** Problems with the `$…$` and `$$…$$` math in one markdown string. */
export function mathProblems(markdown: string): string[] {
  const problems: string[] = [];
  // code is literal; "\$" is a real dollar sign
  let text = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`\n]*`/g, " ")
    .replace(/\\\$/g, " ");
  const render = (tex: string, displayMode: boolean) => {
    try {
      katex.renderToString(tex, { displayMode, throwOnError: true, strict: false });
    } catch (e) {
      problems.push(`KaTeX cannot parse "${tex.slice(0, 60)}": ${(e as Error).message.slice(0, 90)}`);
    }
  };
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (_, tex: string) => {
    render(tex, true);
    return " ";
  });
  // inline math cannot span paragraphs
  for (const paragraph of text.split(/\n\s*\n/)) {
    const parts = paragraph.split("$");
    if (parts.length % 2 === 0) {
      problems.push(`unmatched "$" near "${paragraph.trim().slice(0, 60)}" (write money as \\$)`);
      continue;
    }
    for (let i = 1; i < parts.length; i += 2) {
      const tex = parts[i]!;
      if (PROSE.test(tex.replace(TEXT_COMMAND, " ")))
        problems.push(`"$${tex.slice(0, 50)}…$" reads as prose, not math (write money as \\$)`);
      else render(tex, false);
    }
  }
  return problems;
}

/** Every string in a content object, except raw LaTeX fields that are rendered separately. */
export function* strings(value: unknown, path = ""): Generator<[string, string]> {
  if (typeof value === "string") {
    if (!/\.(latex|symbol)$/.test(path)) yield [path, value];
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) yield* strings(v, `${path}.${k}`);
  }
}

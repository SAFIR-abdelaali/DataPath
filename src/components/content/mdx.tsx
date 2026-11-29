import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import type { AnimationSpec } from "@content/schema";
import { rehypeHeadingIds, type Heading } from "@/lib/content/headings";
import { AnimationPlaceholder } from "./animation";
import { AnimationMount } from "@/animations/runtime/animation-mount";
import { ModelCompare } from "./model-compare";
import { Callout } from "./callout";

/** Markdown tables can be wider than a phone, so each gets its own scroll box. */
const markdownComponents = {
  table: (props: React.ComponentProps<"table">) => (
    <div className="overflow-x-auto" data-scroll-label="Table">
      <table {...props} />
    </div>
  ),
};

/**
 * Compiles a lesson body and returns it with its headings (for the table of contents).
 * Only whitelisted components are available to MDX.
 */
export async function compileLesson(source: string, animations: AnimationSpec[]) {
  const specs = new Map(animations.map((a) => [a.id, a]));
  const headings: Heading[] = [];
  const { content } = await compileMDX({
    source,
    options: {
      mdxOptions: {
        remarkPlugins: [remarkGfm, remarkMath],
        rehypePlugins: [[rehypeHeadingIds, headings], rehypeKatex],
      },
      blockJS: false, // lesson MDX is repo-authored; plain expressions like ids={[...]} are needed
      blockDangerousJS: true,
    },
    components: {
      ...markdownComponents,
      Animation: ({ id }: { id: string }) => {
        const spec = specs.get(id);
        const fallback = <AnimationPlaceholder spec={spec} id={id} />;
        return spec ? <AnimationMount spec={spec} fallback={fallback} /> : fallback;
      },
      ModelCompare,
      Callout,
    },
  });
  return { content: <div className="lesson">{content}</div>, headings };
}

/** Renders a short markdown string (definitions, explanations, options) with math support. */
export async function Md({ children }: { children: string }) {
  const { content } = await compileMDX({
    source: children,
    options: {
      mdxOptions: { remarkPlugins: [remarkGfm, remarkMath], rehypePlugins: [rehypeKatex] },
      blockJS: true,
    },
    components: markdownComponents,
  });
  return <>{content}</>;
}

import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import type { AnimationSpec } from "@content/schema";
import { AnimationPlaceholder } from "./animation";
import { AnimationMount } from "@/animations/runtime/animation-mount";
import { ModelCompare } from "./model-compare";
import { Callout } from "./callout";

/** Renders a lesson body. Only whitelisted components are available to MDX. */
export async function Lesson({ source, animations }: { source: string; animations: AnimationSpec[] }) {
  const specs = new Map(animations.map((a) => [a.id, a]));
  const { content } = await compileMDX({
    source,
    options: {
      mdxOptions: { remarkPlugins: [remarkGfm, remarkMath], rehypePlugins: [rehypeKatex] },
      blockJS: false, // lesson MDX is repo-authored; plain expressions like ids={[...]} are needed
      blockDangerousJS: true,
    },
    components: {
      Animation: ({ id }: { id: string }) => {
        const spec = specs.get(id);
        const fallback = <AnimationPlaceholder spec={spec} id={id} />;
        return spec ? <AnimationMount spec={spec} fallback={fallback} /> : fallback;
      },
      ModelCompare,
      Callout,
    },
  });
  return <div className="lesson">{content}</div>;
}

/** Renders a short markdown string (definitions, explanations, options) with math support. */
export async function Md({ children }: { children: string }) {
  const { content } = await compileMDX({
    source: children,
    options: {
      mdxOptions: { remarkPlugins: [remarkGfm, remarkMath], rehypePlugins: [rehypeKatex] },
      blockJS: true,
    },
  });
  return <>{content}</>;
}

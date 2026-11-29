// A tiny rehype plugin: gives lesson h2/h3 elements stable ids and collects them for the
// table of contents. Runs before KaTeX so heading text is still plain.
export interface Heading {
  id: string;
  text: string;
  depth: 2 | 3;
}

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const textOf = (n: HastNode): string => (n.value ?? "") + (n.children ?? []).map(textOf).join("");

export function rehypeHeadingIds(out: Heading[]) {
  return (tree: HastNode) => {
    const seen = new Map<string, number>();
    const walk = (node: HastNode) => {
      if (node.type === "element" && (node.tagName === "h2" || node.tagName === "h3")) {
        const text = textOf(node).trim();
        const base = `l-${slugify(text) || "section"}`;
        const n = seen.get(base) ?? 0;
        seen.set(base, n + 1);
        const id = n ? `${base}-${n + 1}` : base;
        node.properties = { ...node.properties, id };
        out.push({ id, text, depth: node.tagName === "h2" ? 2 : 3 });
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

// Renders content/sources.md from content/sources.json. Usage: npm run sources:md
import { readFileSync, writeFileSync } from "node:fs";

const sources = JSON.parse(readFileSync(new URL("../content/sources.json", import.meta.url), "utf8"));
const groups = [
  ["official-docs", "Official documentation"],
  ["open-textbook", "Open textbooks"],
  ["university", "University material"],
  ["reference", "References and standards"],
  ["standard", "References and standards"],
  ["paper", "Papers"],
  ["engineering-blog", "Engineering blogs"],
  ["interview-guide", "Interview-prep guides (topic signal only)"],
];
const cell = (s) => String(s).replace(/\|/g, "\\|");

let md = `# DataPath Source Registry

Generated from [sources.json](sources.json) by \`npm run sources:md\`. Do not edit by hand.
Link health is checked by \`npm run validate:content -- --links\` (401/403/406/429 are reported as bot blocks, not failures).

## How sources are used

- **facts**: may back claims in lessons, MCQs, model profiles and cases. Every claim is cross-checked against a second source or the official docs.
- **topics-only**: interview-prep guides. They tell us *which* concepts come up. We never copy their questions or wording, and the validator forbids citing them.
- *Link only* licenses (all rights reserved, or NonCommercial) mean we link and learn but reuse **no** text, figures or exercises. DataPath may become commercial, so NC-licensed text is treated as link-only too.
- Version-sensitive facts are pinned per module in \`module.json > versionNotes\`.
`;
const done = new Set();
for (const [type, title] of groups) {
  if (done.has(title)) continue;
  const rows = sources.filter((s) => groups.find(([t]) => t === s.type)?.[1] === title);
  if (!rows.length) continue;
  done.add(title);
  md += `\n## ${title}\n\n| ID | Source | License | Usage | Accessed | Why trusted |\n|---|---|---|---|---|---|\n`;
  for (const s of rows) md += `| \`${s.id}\` | [${cell(s.title)}](${s.url}) (${cell(s.publisher)}) | ${cell(s.license)} | ${s.usage} | ${s.accessedAt} | ${cell(s.trust)} |\n`;
}
writeFileSync(new URL("../content/sources.md", import.meta.url), md);
console.log(`sources.md: ${sources.length} sources`);

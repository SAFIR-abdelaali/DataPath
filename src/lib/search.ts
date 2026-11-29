export type SearchDoc = {
  id: string;
  kind: "module" | "definition" | "model";
  title: string;
  body: string;
  href: string;
};

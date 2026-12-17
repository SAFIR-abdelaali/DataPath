/** The small, serializable shape of a module that client views need. */
export interface ModuleNode {
  id: string;
  title: string;
  track: "foundations" | "data-scientist" | "data-engineer";
  area: string;
  /** Position in the track's learning path, from 1. */
  step: number;
  href: string;
  published: boolean;
  prerequisites: string[];
}

// One static JSON file of rendered questions per published module, fetched when a session starts.
import { getAllModules, isAuthored } from "@/lib/content";
import { getPracticeQuestions } from "@/lib/content/practice";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllModules()
    .filter(isAuthored)
    .map((m) => ({ module: m.id }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ module: string }> }) {
  return Response.json(getPracticeQuestions((await params).module));
}

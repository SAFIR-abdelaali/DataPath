import Link from "next/link";
import { getModelProfile, getModule, moduleHref } from "@/lib/content";
import { RatingBar } from "@/components/ui/gamification";

const AXES = [
  ["interpretability", "Interpretability"],
  ["accuracyOnTabular", "Tabular accuracy"],
  ["trainingSpeed", "Training speed"],
  ["predictionSpeed", "Prediction speed"],
  ["smallDataFriendliness", "Small data"],
  ["highDimensionality", "High dimensions"],
  ["robustnessToOutliers", "Outlier robustness"],
  ["easeOfTuning", "Ease of tuning"],
] as const;

/** Side-by-side model comparison from content/models/*.json (ratings 1–5). */
export function ModelCompare({ ids }: { ids: string[] }) {
  const rows = ids.map((id) => ({ id, p: getModelProfile(id) }));
  return (
    <div
      className="model-compare border-line bg-surface-1 my-6 overflow-x-auto rounded-lg border"
      role="region"
      aria-label="Model comparison"
      tabIndex={0}
    >
      <table className="m-0 w-full text-sm">
        <caption className="text-ink-muted px-3 py-2 text-left text-xs">
          Model comparison (1 = poor, 5 = excellent, relative within classical ML)
        </caption>
        <thead>
          <tr>
            <th scope="col" className="bg-surface-1 sticky left-0 z-10">
              Model
            </th>
            {AXES.map(([, label]) => (
              <th scope="col" key={label} className="whitespace-nowrap">
                {label}
              </th>
            ))}
            <th scope="col" className="whitespace-nowrap">
              Needs scaling?
            </th>
            <th scope="col">Extrapolates?</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ id, p }) => {
            if (!p)
              return (
                <tr key={id}>
                  <th scope="row" className="bg-surface-1 sticky left-0">
                    {id}
                  </th>
                  <td colSpan={AXES.length + 2}>Profile coming soon</td>
                </tr>
              );
            const mod = getModule(p.moduleId);
            return (
              <tr key={id} className="hover:bg-surface-2">
                <th scope="row" className="bg-surface-1 sticky left-0 z-10 min-w-40">
                  {mod && mod.status !== "planned" ? <Link href={moduleHref(mod)}>{p.name}</Link> : p.name}
                </th>
                {AXES.map(([k, label]) => (
                  <td key={k}>
                    <RatingBar value={p.ratings[k]} label={label} />
                  </td>
                ))}
                <td>{p.practical.needsFeatureScaling ? "Yes" : "No"}</td>
                <td>{p.practical.canExtrapolate ? "Yes" : "No"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

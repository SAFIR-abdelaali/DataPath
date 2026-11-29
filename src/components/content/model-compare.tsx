import Link from "next/link";
import { getModelProfile, getModule, moduleHref } from "@/lib/content";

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
    <div className="model-compare" role="region" aria-label="Model comparison" tabIndex={0}>
      <table>
        <caption>Model comparison (1 = poor, 5 = excellent, relative within classical ML)</caption>
        <thead>
          <tr>
            <th scope="col">Model</th>
            {AXES.map(([, label]) => (
              <th scope="col" key={label}>
                {label}
              </th>
            ))}
            <th scope="col">Scaling?</th>
            <th scope="col">Extrapolates?</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ id, p }) => {
            if (!p)
              return (
                <tr key={id}>
                  <th scope="row">{id}</th>
                  <td colSpan={AXES.length + 2}>Profile coming soon</td>
                </tr>
              );
            const mod = getModule(p.moduleId);
            return (
              <tr key={id}>
                <th scope="row">
                  {mod && mod.status !== "planned" ? <Link href={moduleHref(mod)}>{p.name}</Link> : p.name}
                </th>
                {AXES.map(([k]) => (
                  <td key={k}>{p.ratings[k]}</td>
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

import type { AnimationSpec } from "@content/schema";

/**
 * Static storyboard shown for animations that are not built yet, so content never blocks on
 * animation work.
 */
export function AnimationPlaceholder({ id, spec }: { id: string; spec?: AnimationSpec }) {
  return (
    <figure
      className="border-line bg-surface-1 my-6 rounded-lg border border-dashed px-4 py-3"
      data-animation-id={id}
      aria-label={spec ? `Animation: ${spec.title}` : `Animation ${id}`}
    >
      <figcaption>
        <p className="text-ink m-0 font-semibold">Animation: {spec?.title ?? id}</p>
        {spec && <p className="text-ink-secondary m-0 text-sm">{spec.teaches}</p>}
      </figcaption>
      {spec && (
        <details className="mt-2 text-sm">
          <summary className="text-ink-secondary cursor-pointer">Storyboard (static version)</summary>
          <ol className="text-ink-secondary">
            {spec.frames.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ol>
          <p className="text-ink-secondary">
            <em>Takeaway:</em> {spec.takeaway}
          </p>
        </details>
      )}
    </figure>
  );
}

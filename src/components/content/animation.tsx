import type { AnimationSpec } from "@content/schema";

/**
 * Placeholder for concept animations. Prompt 3 replaces this with a registry of lazy-loaded,
 * interactive components keyed by id; the spec (storyboard) is already authored in module.json.
 */
export function AnimationPlaceholder({ id, spec }: { id: string; spec?: AnimationSpec }) {
  return (
    <figure
      className="animation-placeholder"
      data-animation-id={id}
      aria-label={spec ? `Animation: ${spec.title}` : `Animation ${id}`}
    >
      <figcaption>
        <strong>Animation: {spec?.title ?? id}</strong>
        {spec && <p>{spec.teaches}</p>}
      </figcaption>
      {spec && (
        <details>
          <summary>Storyboard (static version)</summary>
          <ol>
            {spec.frames.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ol>
          <p>
            <em>Takeaway:</em> {spec.takeaway}
          </p>
        </details>
      )}
    </figure>
  );
}

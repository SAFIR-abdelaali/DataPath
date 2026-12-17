const NAME = "DataPath";
/** Letters from this index on are drawn in the accent color where `split` is set. */
const SPLIT = 4;

/**
 * The name, with a diagonal shine sweeping across it (`.brand-sheen` in globals.css). It is hidden
 * from screen readers, so the element around it needs an aria-label.
 */
export function BrandWord({ split = false }: { split?: boolean }) {
  return (
    <span aria-hidden data-text={NAME} className="brand-sheen">
      {split ? (
        <>
          {NAME.slice(0, SPLIT)}
          <span className="text-accent">{NAME.slice(SPLIT)}</span>
        </>
      ) : (
        NAME
      )}
    </span>
  );
}

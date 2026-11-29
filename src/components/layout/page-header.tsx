export function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="mb-8">
      {eyebrow && <p className="text-ink-muted m-0 font-mono text-xs tracking-widest uppercase">{eyebrow}</p>}
      <h1 className="mt-1 mb-2">{title}</h1>
      {children && <p className="text-ink-secondary m-0 max-w-[68ch]">{children}</p>}
    </header>
  );
}

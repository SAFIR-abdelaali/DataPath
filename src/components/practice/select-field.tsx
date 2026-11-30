/** A labelled native select whose first option means "no filter". */
export function SelectField({
  label,
  value,
  onChange,
  options,
  all,
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string | undefined) => void;
  options: { value: string; label: string }[];
  all: string;
}) {
  return (
    <label className="grid min-w-0 gap-1.5 text-sm">
      <span className="text-ink font-medium">{label}</span>
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || undefined)}
        className="border-line bg-surface-1 text-ink h-10 w-full min-w-0 rounded-md border px-2"
      >
        <option value="">{all}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

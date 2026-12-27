/** Shared pieces for the interactive figures in Insights posts. */
export function PostFigure({ label, caption, children }: { label: string; caption: React.ReactNode; children: React.ReactNode }) {
  return (
    <figure className="mx-0 my-8" aria-label={label}>
      <div className="rounded-[14px] border border-rule bg-figbg p-4 sm:p-5">{children}</div>
      <figcaption className="mt-3 text-[14px] leading-[1.6] text-muted">{caption}</figcaption>
    </figure>
  );
}

/** A row of buttons where one is chosen. */
export function Choices<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={`min-h-[40px] rounded-lg border px-3.5 text-[14px] ${
            o.value === value ? "border-lime bg-markbg text-paper" : "border-edge text-body hover:border-lime hover:text-paper"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

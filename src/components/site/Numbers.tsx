/** Headline numbers in a row, such as "1,000+ members". */
export function Numbers({ items }: { items: { value: string; label: string }[] }) {
  return (
    <dl className="flex flex-wrap gap-x-7 gap-y-3">
      {items.map(({ value, label }) => (
        <div key={label} className="flex flex-col-reverse">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="font-display text-2xl leading-tight font-bold tracking-tight">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

interface FactsProps {
  items: Array<{ label: string; value: string }>;
}

export function Facts({ items }: FactsProps) {
  return (
    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {items.map(({ label, value }) => (
        <div
          key={label}
          className="rounded-xl border border-border/80 bg-card/50 px-4 py-3 dark:bg-card/30"
        >
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="mt-0.5 text-sm font-medium md:text-base">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

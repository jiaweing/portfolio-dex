/* A ruled row of small-label, big-number figures: the site's visitor
   numbers on the landing page and on the sponsor page. */

export interface StatItem {
  value: string;
  label: string;
}

export function StatRow({ items }: { items: StatItem[] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-border/60 border-y py-5 sm:grid-cols-4">
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-muted-foreground text-xs">{item.label}</dt>
          <dd className="mt-1 font-semibold text-2xl text-foreground tabular-nums leading-none">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function Tags({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2 font-mono text-xs text-muted-foreground">
      {items.map((item) => (
        <li key={item} className="rounded-sm border px-2 py-1">
          {item}
        </li>
      ))}
    </ul>
  );
}

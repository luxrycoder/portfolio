import { ArrowUpRight } from "lucide-react";

/** A titled card that ends in one outside link. */
export function InfoCard({
  id,
  label,
  title,
  href,
  linkText,
  children,
}: {
  id: string;
  label: string;
  title: string;
  href: string;
  linkText: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="flex scroll-mt-20 flex-col gap-3 rounded border bg-card p-7">
      <h2 className="font-mono text-xs text-muted-foreground">{label}</h2>
      <h3 className="text-2xl font-bold">{title}</h3>
      <p className="grow leading-relaxed text-muted-foreground">{children}</p>
      <a href={href} target="_blank" rel="noreferrer" className="text-primary hover:underline">
        {linkText} <ArrowUpRight aria-hidden className="inline size-4" />
      </a>
    </section>
  );
}

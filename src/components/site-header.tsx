import Link from "next/link";

import { site } from "@/content/site";

const links = [
  { label: "Selected work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
  { label: "Resume", href: site.linkedin },
];

export function SiteHeader() {
  return (
    <nav className="flex flex-wrap items-center justify-between gap-x-6 rounded border bg-card px-5 py-2">
      <Link href="/" className="py-2 font-semibold">
        {site.name}
      </Link>
      <ul className="flex gap-4 text-[13px] sm:gap-5 sm:text-sm text-muted-foreground">
        {links.map((link) => (
          <li key={link.label}>
            <Link href={link.href} className="block py-2 hover:text-foreground">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

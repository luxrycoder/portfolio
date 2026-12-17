"use client";

import Link from "next/link";
import { useState } from "react";

import { ThemeToggle } from "@/components/theme-toggle";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";

const links = [
  { label: "Selected work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
  { label: "Resume", href: site.resume },
];

/** Name, links and theme switch. On phones the links sit behind a menu button. */
export function NavBar({
  className,
  onNavigate,
}: {
  className?: string;
  /** Return true if the page handled the link itself. */
  onNavigate?: (href: string) => boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <nav
      className={cn("flex h-14 items-center gap-3", className)}
      onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
    >
      <Link href="/" className="mr-auto py-2 font-heading font-bold">
        {site.name}
      </Link>
      <ul
        id="nav-links"
        className={cn(
          "absolute inset-x-0 top-full flex-col border-b bg-card px-5 py-2 text-sm text-muted-foreground",
          "sm:static sm:flex sm:flex-row sm:gap-7 sm:border-0 sm:bg-transparent sm:p-0",
          open ? "flex" : "hidden",
        )}
      >
        {links.map((link) => (
          <li key={link.label}>
            {link.href ? (
              <Link
                href={link.href}
                onClick={(event) => {
                  setOpen(false);
                  if (onNavigate?.(link.href)) event.preventDefault();
                }}
                className="block py-3 hover:text-foreground"
              >
                {link.label}
              </Link>
            ) : (
              <span className="block py-3">
                {link.label}
                <span className="text-xs"> soon</span>
              </span>
            )}
          </li>
        ))}
      </ul>
      <ThemeToggle />
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="nav-links"
        aria-label="Menu"
        className="grid size-9 shrink-0 place-items-center rounded-md text-muted-foreground hover:text-foreground sm:hidden"
      >
        <span aria-hidden>{open ? "✕" : "☰"}</span>
      </button>
    </nav>
  );
}

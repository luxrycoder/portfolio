import Link from "next/link";

import { Shell } from "@/components/shell";
import { SiteHeader } from "@/components/site-header";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Shell>
      <SiteHeader />
      <main id="content" tabIndex={-1} className="flex min-h-[50dvh] flex-col items-center justify-center gap-4 text-center">
        <p className="font-mono text-xs text-muted-foreground">404</p>
        <h1 className="text-4xl font-bold sm:text-5xl">Lost in the galaxy</h1>
        <p className="text-muted-foreground">There is no page at this address.</p>
        <Link href="/" className="py-2 text-primary hover:underline">
          Back to the start
        </Link>
      </main>
    </Shell>
  );
}

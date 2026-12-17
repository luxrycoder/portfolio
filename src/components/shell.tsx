import { site } from "@/content/site";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-12 px-5 py-6 sm:px-8">
      {children}
      <footer className="border-t pt-6 font-mono text-xs text-muted-foreground">
        © 2026 {site.name} · {site.location} · aka {site.alias}
      </footer>
    </div>
  );
}

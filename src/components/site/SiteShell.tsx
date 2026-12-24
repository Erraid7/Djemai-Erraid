import Link from "next/link";
import { Mail, Terminal } from "lucide-react";

/** Frame for the regular pages that sit alongside the API client. */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <div className="app-vignette absolute inset-0" />
        <div className="app-grid absolute inset-0" />
      </div>

      <header className="border-b border-border bg-surface">
        <nav
          aria-label="Main"
          className="mx-auto flex max-w-5xl items-center gap-4 px-5 py-3 text-sm"
        >
          <Link
            href="/"
            className="mono inline-flex items-center gap-2 font-semibold text-foreground"
          >
            <Terminal className="h-4 w-4 text-primary" />
            erraid.api
          </Link>
          <Link
            href="/projects"
            className="ml-auto text-muted-foreground transition-colors hover:text-foreground"
          >
            Projects
          </Link>
          <Link
            href="/#POST:/api/contact"
            className="press inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-2 px-3 py-1.5 font-medium text-foreground hover:border-primary/50"
          >
            <Mail className="h-3.5 w-3.5 text-primary" />
            Contact
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10">{children}</main>
    </div>
  );
}

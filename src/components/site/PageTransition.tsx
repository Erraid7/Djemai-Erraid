import { ViewTransition } from "react";
import { cn } from "@/lib/utils";

/**
 * Wraps each page's content so navigating animates it. It has to sit in every
 * page.tsx: a layout persists between pages, so it never enters or exits.
 */
export function Page({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <main id="content" className={cn("wrap pt-8 pb-16 @xl:pt-10", className)}>
        {children}
      </main>
    </ViewTransition>
  );
}

export function PageHeader({ title, text }: { title: string; text: string }) {
  return (
    <header className="max-w-3xl">
      <h1 className="text-[clamp(2rem,5cqi,3rem)] leading-[1.04] font-bold">{title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted-foreground @xl:text-xl">{text}</p>
    </header>
  );
}

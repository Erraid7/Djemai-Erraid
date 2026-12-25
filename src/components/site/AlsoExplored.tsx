import { t } from "@/lib/i18n";
import { explored } from "@/lib/seed/explored";
import { Star } from "./Star";

/** Closes the project grid with the work that has no page of its own. */
export function AlsoExplored() {
  return (
    <section className="flex h-full flex-col rounded-xl border border-dashed border-border-strong bg-surface p-5 @xl:p-6">
      <h2 className="text-2xl font-semibold">{t.projects.explored}</h2>
      <ul className="mt-3 flex flex-1 flex-col justify-between">
        {explored.map(({ mark, title, text, tech }) => (
          <li key={title} className="flex gap-3.5 border-t border-border py-3 last:pb-0">
            <Star className="mt-0.5 size-8 fill-primary/10 stroke-primary/50 font-display text-[13px] font-bold text-primary">{mark}</Star>
            <div>
              <h3 className="font-sans text-base font-semibold tracking-normal">{title}</h3>
              <p className="text-[15px] leading-snug text-muted-foreground">{text}</p>
              <p dir="ltr" className="mono mt-1 text-xs text-primary">{tech}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

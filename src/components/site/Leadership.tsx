import { leadership } from "@/lib/seed/profile";

const MOST = Math.max(...leadership.map((l) => l.people));

/** Three years in one club, as bars drawn to scale. */
export function Leadership() {
  return (
    <ol className="mt-7 divide-y divide-border border-y border-border">
      {leadership.map(({ years, role, people, value, label, text }) => (
        <li key={years} className="reveal grid gap-x-10 gap-y-3 py-6 @2xl:grid-cols-[15rem_1fr]">
          <div>
            <p className="text-[15px] text-muted-foreground">{years}</p>
            <h3 className="mt-0.5 text-xl font-semibold">{role}</h3>
          </div>
          <div className="min-w-0">
            <p className="flex flex-wrap items-baseline gap-x-2.5">
              <span className="font-display text-4xl leading-none font-bold tracking-tight text-primary">{value}</span>
              <span className="font-medium">{label}</span>
            </p>
            <div aria-hidden className="mt-3 h-2.5 rounded-full bg-surface-3">
              <div className="h-full min-w-1.5 rounded-full bg-primary" style={{ width: `${(people / MOST) * 100}%` }} />
            </div>
            <p className="mt-3 leading-relaxed text-muted-foreground">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

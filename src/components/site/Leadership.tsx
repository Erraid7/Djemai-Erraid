import { leadership } from "@/lib/seed/profile";
import { cn } from "@/lib/utils";
import { CountUp } from "./CountUp";

const FILL = {
  primary: "hover:border-primary hover:bg-primary hover:text-primary-foreground",
  post: "hover:border-post hover:bg-post hover:text-post-foreground",
  patch: "hover:border-patch hover:bg-patch hover:text-primary-foreground",
};
const COLOURS = ["primary", "post", "patch", "post", "patch", "primary"] as const;

/**
 * Number cards that fly in from their own side and count up, after the ones on
 * the website of the club they're about.
 */
export function Leadership() {
  return (
    // Clipped, because the cards start outside the page.
    <div className="-mx-4 overflow-x-clip px-4">
      <ul className="mt-7 grid grid-cols-2 gap-3 pb-6 @xl:gap-4 @3xl:grid-cols-3">
        {leadership.map(({ value, suffix, label, detail }, i) => (
          <li
            key={label}
            className={cn(
              "fly",
              i % 2 ? "fly-end" : "fly-start",
              i % 3 === 0 ? "@3xl:fly-start" : i % 3 === 1 ? "@3xl:fly-up" : "@3xl:fly-end",
              // Every other column sits a little lower.
              i % 2 && "translate-y-6",
              i % 3 === 1 ? "@3xl:translate-y-6" : "@3xl:translate-y-0",
            )}
          >
            <div
              className={cn(
                "group flex h-full min-h-40 flex-col justify-between gap-6 rounded-xl border border-border bg-surface p-4 transition-colors duration-300 @xl:min-h-48 @xl:p-6",
                FILL[COLOURS[i % COLOURS.length]!],
              )}
            >
              <p className="font-display text-4xl leading-none font-bold tracking-tight @xl:text-5xl">
                <CountUp to={value} suffix={suffix} />
              </p>
              <div className="text-end">
                <h3 className="text-lg leading-tight font-semibold @xl:text-2xl">{label}</h3>
                <p className="mt-1 text-sm leading-snug text-muted-foreground transition-colors duration-300 group-hover:text-inherit">{detail}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

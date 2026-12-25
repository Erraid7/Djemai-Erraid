"use client";

import { Fragment } from "react";
import { ArrowRight, Gavel, ScanSearch, Wrench } from "lucide-react";
import { t } from "@/lib/i18n";
import type { AgentRun } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PlayButton } from "./PlayButton";
import { usePlayback } from "./usePlayback";

const AGENTS = [
  { id: "auditor", icon: ScanSearch },
  { id: "fixer", icon: Wrench },
  { id: "judge", icon: Gavel },
] as const;

/** Replays a logged run of the three agents, one step at a time. */
export function SwarmRun({ run }: { run: AgentRun }) {
  const playback = usePlayback(run.steps.length, 4200);
  const index = playback.step ?? 0;
  const step = run.steps[index]!;
  const before = run.steps[index - 1]?.code.split("\n") ?? [];

  return (
    <div className="overflow-hidden rounded-xl border border-border-strong bg-surface shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
        <p className="max-w-md text-[15px] text-muted-foreground">{t.caseStudy.swarm.intro}</p>
        <PlayButton playback={playback} label={t.caseStudy.swarm.play} />
      </div>

      <ol className="flex items-stretch gap-2 p-5 @xl:gap-4">
        {AGENTS.map(({ id, icon: Icon }, i) => {
          const active = step.agent === id;
          return (
            <Fragment key={id}>
              {i > 0 ? (
                <li aria-hidden className={cn("shrink-0 self-center transition-colors", active ? "text-primary" : "text-border-strong")}>
                  <ArrowRight className="size-5 rtl:rotate-180" />
                </li>
              ) : null}
              <li
                aria-current={active ? "step" : undefined}
                className={cn(
                  "flex min-w-0 flex-1 flex-col items-center gap-1.5 rounded-lg border p-3 text-center transition-[background-color,border-color,color,transform] duration-500 ease-out-expo @xl:p-4",
                  active ? "scale-[1.03] border-primary bg-primary text-primary-foreground" : "border-border bg-background",
                )}
              >
                <Icon className="size-6" />
                <span className="font-semibold">{t.caseStudy.swarm.agents[id].name}</span>
                <span className={cn("text-[13px] leading-snug @max-xl:hidden", !active && "text-muted-foreground")}>
                  {t.caseStudy.swarm.agents[id].job}
                </span>
              </li>
            </Fragment>
          );
        })}
      </ol>

      <div className="grid border-t border-border @3xl:grid-cols-2">
        <div aria-live="polite" className="p-5 @3xl:min-h-56">
          <div key={index} className="rise">
            <p className="text-sm text-muted-foreground">{t.caseStudy.swarm.step(index + 1, run.steps.length)}</p>
            <h3 className="mt-0.5 text-xl font-semibold">{step.title}</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">{step.text}</p>
          </div>
          <div className="mt-5">
            <p className="flex items-baseline justify-between text-sm">
              <span className="text-muted-foreground">{t.caseStudy.swarm.score}</span>
              <span className="font-display text-2xl font-bold tabular-nums">{step.score}/10</span>
            </p>
            <div aria-hidden className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-3">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-1000 ease-out-expo"
                style={{ width: `${step.score * 10}%` }}
              />
            </div>
          </div>
        </div>
        <figure className="min-w-0 border-border bg-surface-2 p-5 @max-3xl:border-t @3xl:border-s">
          <figcaption className="mono text-[13px] text-muted-foreground">bad_syntax.py</figcaption>
          <pre dir="ltr" className="mt-3 text-[13px] leading-relaxed break-words whitespace-pre-wrap">
            {step.code.split("\n").map((line, i) => (
              // A new key for each step, so changed lines light up again.
              <span
                key={`${index}-${i}`}
                className={cn("block min-h-[1lh] rounded-sm", index > 0 && !before.includes(line) && "row-changed")}
              >
                {line}
              </span>
            ))}
          </pre>
        </figure>
      </div>

      <div className="flex justify-center gap-1 border-t border-border p-3">
        {run.steps.map((s, i) => (
          <button
            key={i}
            type="button"
            aria-label={`${t.caseStudy.swarm.step(i + 1, run.steps.length)}: ${s.title}`}
            aria-current={i === index ? "step" : undefined}
            onClick={() => playback.pick(i)}
            className="group grid size-8 place-items-center rounded-md"
          >
            <span className={cn("h-2 rounded-full transition-all duration-300", i === index ? "w-6 bg-primary" : "w-2 bg-border-strong group-hover:bg-muted-foreground")} />
          </button>
        ))}
      </div>
    </div>
  );
}

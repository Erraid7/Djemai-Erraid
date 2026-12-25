"use client";

import { Fragment, useState } from "react";
import { t } from "@/lib/i18n";
import type { SystemMap as Map } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PlayButton } from "./PlayButton";
import { TechIcon } from "./TechIcon";
import { usePlayback } from "./usePlayback";

/**
 * How a product is put together: its parts in layers, from people to data, and
 * one real situation to follow through them.
 */
export function SystemMap({ map }: { map: Map }) {
  const { layers, journey } = map;
  const playback = usePlayback(journey.steps.length);
  const [picked, setPicked] = useState(layers[0]!.parts[0]!.id);

  const { step } = playback;
  const at = step === null ? picked : journey.steps[step]!.at;
  const partAt = (id: string) => layers.flatMap((l) => l.parts).find((p) => p.id === id)!;
  const part = partAt(at);
  const layerOf = (id: string) => layers.findIndex((l) => l.parts.some((p) => p.id === id));

  // While following, light up the line the request just crossed.
  const from = step ? layerOf(journey.steps[step - 1]!.at) : null;
  const to = layerOf(at);
  const crossed = (gap: number) => from !== null && gap >= Math.min(from, to) && gap < Math.max(from, to);

  const explanation = (
    <p key={part.id} className="rise text-[15px] leading-relaxed">
      <span className="font-semibold">{part.name}.</span> <span className="text-muted-foreground">{part.text}</span>
    </p>
  );

  return (
    <div className="grid overflow-hidden rounded-xl border border-border-strong bg-surface shadow-soft @3xl:grid-cols-[1.25fr_1fr]">
      <div className="p-5 @xl:p-6">
        {layers.map((layer, i) => (
          <Fragment key={layer.label}>
            {i > 0 ? (
              <div aria-hidden className="relative mx-auto h-5 w-px bg-border-strong">
                {crossed(i - 1) ? (
                  <span key={step} className={cn("flow-dot", from! > to && "flow-dot-up")} />
                ) : null}
              </div>
            ) : null}
            <section className="rounded-lg border border-border bg-background p-3">
              <h3 className="mb-2 font-sans text-[13px] font-medium tracking-normal text-muted-foreground">{layer.label}</h3>
              <ul className="flex flex-wrap gap-2">
                {layer.parts.map((p) => {
                  const active = p.id === at;
                  return (
                    <li key={p.id} className="min-w-28 flex-1">
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          playback.pick(null);
                          setPicked(p.id);
                        }}
                        className={cn(
                          "press flex h-full w-full flex-col justify-center rounded-md border px-3 py-2 text-start",
                          active
                            ? "border-primary bg-primary text-primary-foreground shadow-soft"
                            : "border-border-strong bg-surface hover:border-primary",
                        )}
                      >
                        <span className="text-[15px] leading-tight font-semibold">{p.name}</span>
                        {p.tech ? (
                          <span className={cn("mt-1 inline-flex items-center gap-1.5 text-[13px]", !active && "text-muted-foreground")}>
                            <TechIcon name={p.tech} className="size-3.5" />
                            {p.tech}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {/* On a phone the map is taller than the screen, so the answer stays by the tap. */}
              <div aria-live="polite" className="@3xl:hidden">
                {to === i ? <div className="mt-3">{explanation}</div> : null}
              </div>
            </section>
          </Fragment>
        ))}
        <div aria-live="polite" className="mt-4 min-h-18 @max-3xl:hidden">
          {explanation}
        </div>
      </div>

      <div className="border-border bg-surface-2 p-5 @max-3xl:border-t @xl:p-6 @3xl:border-s">
        <p className="text-sm text-muted-foreground">{t.caseStudy.example}</p>
        <h3 className="mt-0.5 text-xl font-semibold">{journey.title}</h3>
        <div className="mt-4">
          <PlayButton playback={playback} label={t.caseStudy.follow} />
        </div>
        <ol className="mt-4 space-y-1">
          {journey.steps.map((s, i) => (
            <li key={i}>
              <button
                type="button"
                aria-current={step === i ? "step" : undefined}
                onClick={() => playback.pick(i)}
                className={cn(
                  "flex w-full gap-3 rounded-md px-2.5 py-2 text-start text-[15px] leading-snug transition-colors",
                  step === i ? "bg-surface font-medium shadow-soft" : "hover:bg-surface-3",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "mono grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold transition-colors",
                    step !== null && i <= step ? "bg-primary text-primary-foreground" : "bg-surface-3",
                  )}
                >
                  {i + 1}
                </span>
                <span className="pt-0.5">
                  {s.text}
                  <span className="mt-0.5 block text-[13px] font-normal text-muted-foreground @3xl:hidden">{partAt(s.at).name}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { t } from "@/lib/i18n";
import { projectPath } from "@/lib/projects";
import type { SkillEntry, SkillGroup } from "@/lib/skillEvidence";
import { cn } from "@/lib/utils";
import { TechIcon } from "./TechIcon";

const LEVELS = ["core", "strong", "working"] as const;

const LOOK: Record<SkillEntry["level"], string> = {
  core: "border-primary bg-primary text-primary-foreground",
  strong: "border-primary/60 bg-surface",
  working: "border-dashed border-border-strong bg-transparent",
};

export function SkillsExplorer({ groups }: { groups: SkillGroup[] }) {
  const [picked, setPicked] = useState<SkillEntry | null>(null);
  // Wide layouts show an example straight away; narrow ones wait for a tap.
  const selected = picked ?? groups[0]!.items[0]!;

  return (
    <div className="mt-10 grid items-start gap-8 @4xl:grid-cols-[1fr_21rem] @4xl:gap-12">
      <div className="min-w-0">
        <dl className="flex flex-wrap gap-x-8 gap-y-3">
          {LEVELS.map((level) => (
            <div key={level} className="flex items-center gap-2.5 text-[15px]">
              <span aria-hidden className={cn("h-5 w-8 rounded border-[1.5px]", LOOK[level])} />
              <dt className="font-semibold">{t.skills.levels[level].label}</dt>
              <dd className="text-muted-foreground @max-2xl:sr-only">{t.skills.levels[level].text}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 divide-y divide-border border-y border-border">
          {groups.map((group) => (
            <section key={group.id} className="reveal grid gap-4 py-7 @2xl:grid-cols-[13rem_1fr] @2xl:gap-8">
              <div>
                <h2 className="text-xl font-semibold">{group.label}</h2>
                <p className="mt-1 text-[15px] leading-snug text-muted-foreground">{group.blurb}</p>
              </div>
              <ul className="flex flex-wrap content-start gap-2">
                {[...group.items]
                  .sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level))
                  .map((skill) => {
                    const count = skill.projects.length;
                    return (
                      <li key={skill.name}>
                        <button
                          type="button"
                          aria-pressed={selected.name === skill.name}
                          onClick={() => setPicked(skill)}
                          className={cn(
                            "press inline-flex items-center gap-2 rounded-md border-[1.5px] px-3.5 py-1.5 text-[15px] font-medium hover:-translate-y-0.5",
                            LOOK[skill.level],
                            selected.name === skill.name && "outline-2 outline-offset-2 outline-foreground",
                          )}
                        >
                          <TechIcon name={skill.name} />
                          {skill.name}
                          {count ? (
                            <span className="text-[13px] tabular-nums">
                              <span aria-hidden>{count}</span>
                              <span className="sr-only">, {t.projects.count(count)}</span>
                            </span>
                          ) : null}
                        </button>
                      </li>
                    );
                  })}
              </ul>
            </section>
          ))}
        </div>
      </div>

      <aside
        aria-live="polite"
        className={cn(
          "rounded-xl border border-border bg-surface p-5 shadow-soft @4xl:sticky @4xl:top-44 @4xl:p-6",
          // Narrow: a card at the bottom of the screen, clear of the skill you tapped.
          "@max-4xl:sticky @max-4xl:bottom-3 @max-4xl:z-10 @max-4xl:border-border-strong @max-4xl:shadow-lift",
          !picked && "@max-4xl:hidden",
        )}
      >
        <button
          type="button"
          onClick={() => setPicked(null)}
          aria-label={t.nav.close}
          className="press absolute end-3 top-3 grid size-10 place-items-center rounded-md hover:bg-surface-2 @4xl:hidden"
        >
          <X className="size-5" />
        </button>
        <Evidence key={selected.name} skill={selected} />
      </aside>
    </div>
  );
}

function Evidence({ skill }: { skill: SkillEntry }) {
  const { projects } = skill;
  const level = t.skills.levels[skill.level];
  return (
    <div className="rise">
      <h2 className="text-2xl font-semibold">{skill.name}</h2>
      <p className="mt-1 text-[15px] text-muted-foreground">
        <span className="font-semibold text-foreground">{level.label}.</span> {level.text}.
      </p>
      {projects.length === 0 ? (
        <p className="mt-4 text-[15px]">{t.skills.noProject}</p>
      ) : (
        <>
          <p className="mt-4 font-semibold">{t.skills.usedIn}</p>
          <ul className="mt-1.5 max-h-52 @max-4xl:max-h-32 space-y-0.5 overflow-y-auto">
            {projects.map((p) => (
              <li key={p.slug}>
                <Link
                  href={projectPath(p)}
                  className="group -mx-2.5 flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 transition-colors hover:bg-surface-2"
                >
                  {p.name}
                  <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary rtl:rotate-180" />
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={`/projects?stack=${encodeURIComponent(skill.name)}`}
            className="mt-3 inline-block font-semibold text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
          >
            {t.skills.all}
          </Link>
        </>
      )}
    </div>
  );
}

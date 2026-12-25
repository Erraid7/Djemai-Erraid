"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Check, Copy, ExternalLink, X } from "lucide-react";
import { ProjectStatusBadge } from "@/components/site/ProjectStatus";
import { TechIcon } from "@/components/site/TechIcon";
import { t } from "@/lib/i18n";
import { projects } from "@/lib/seed/projects";
import { PAGES, type ApiRequest } from "@/lib/routes";
import { SITE_URL } from "@/lib/site";
import { projectAt, suggestionsFor, suggestionsForProject, type Suggestion } from "@/lib/suggestions";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";
import { isForm, useClient, type Result } from "./ClientProvider";
import { Method } from "./Method";

type Tab = keyof typeof t.inspector.tabs;
const REQUEST_TABS: Tab[] = ["explain", "headers", "code"];

/** What happened behind the page, in plain words first. On a project, its facts come first. */
export function Inspector({ onPick, onClose }: { onPick?: () => void; onClose?: () => void }) {
  const { request, sentBody, result, loading, log, go, sendId, detached } = useClient();
  const pathname = usePathname();
  const project = detached ? undefined : projectAt(projects, pathname);
  const tabs = project ? (["project", ...REQUEST_TABS] satisfies Tab[]) : REQUEST_TABS;
  const [chosen, setTab] = useState<Tab | null>(null);
  const tab = chosen && tabs.includes(chosen) ? chosen : tabs[0]!;
  const id = useId();
  // Also true before the first request leaves, so nothing here is offered too early.
  const waiting = loading || !isForm(request);
  const page = detached ? undefined : PAGES.find((p) => p.path === pathname)?.key;
  const pick = ({ request, body }: Suggestion) => {
    onPick?.();
    go(request, body);
  };
  const next = (
    <Suggestions items={project ? suggestionsForProject(project) : suggestionsFor(page)} onPick={pick} />
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-10 shrink-0 items-stretch justify-between border-b border-border px-2">
        <div role="tablist" aria-label={t.inspector.label} className="flex">
          {tabs.map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              id={`${id}-${name}`}
              aria-selected={tab === name}
              aria-controls={`${id}-panel`}
              tabIndex={tab === name ? 0 : -1}
              onClick={() => setTab(name)}
              onKeyDown={(e) => {
                const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                if (!step) return;
                const beside = tabs[(tabs.indexOf(name) + step + tabs.length) % tabs.length]!;
                setTab(beside);
                document.getElementById(`${id}-${beside}`)?.focus();
              }}
              className={cn(
                "-mb-px border-b-2 px-2 text-sm font-medium -outline-offset-3 transition-colors",
                tab === name ? "border-primary" : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {t.inspector.tabs[name]}
            </button>
          ))}
        </div>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label={t.inspector.close}
            title={t.inspector.close}
            className="press grid size-8 shrink-0 place-items-center self-center rounded-md text-muted-foreground hover:bg-surface-2 hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </div>

      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-${tab}`}
        tabIndex={0}
        className="min-h-0 flex-1 overflow-y-auto p-4 -outline-offset-3"
      >
        {tab === "project" && project ? (
          <ProjectFacts project={project} next={next} />
        ) : tab === "code" ? (
          <Snippet text={snippet(request, sentBody)} />
        ) : !result ? (
          <>
            <p className="text-[15px] leading-relaxed text-muted-foreground">
              {waiting ? t.request.sending : t.inspector.unsent}
            </p>
            {waiting ? null : next}
          </>
        ) : tab === "headers" ? (
          <dl dir="ltr" className="mono space-y-2.5 text-xs">
            {Object.entries(result.headers).map(([name, value]) => (
              <div key={name}>
                <dt className="json-key">{name}</dt>
                <dd className="mt-0.5 break-words text-muted-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <Explain key={sendId} request={request} result={result} note={page && t.inspector.notes[page]} next={next} />
        )}
      </div>

      <section className="flex max-h-[36%] shrink-0 flex-col border-t border-border">
        <h2 className="flex justify-between px-4 pt-3 pb-1.5 font-sans text-sm font-semibold tracking-normal">
          {t.inspector.history} <span className="font-normal text-muted-foreground tabular-nums">{log.length}</span>
        </h2>
        <div tabIndex={0} role="group" aria-label={t.inspector.history} className="min-h-0 flex-1 overflow-y-auto px-2 pb-2 -outline-offset-3">
          {log.length ? (
            <ol className="space-y-0.5">
              {log.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onPick?.();
                      go(entry.request, entry.body);
                    }}
                    dir="ltr"
                    className="rise mono flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-start text-xs transition-colors hover:bg-surface-2"
                  >
                    <Method name={entry.request.method} className="w-11 shrink-0" />
                    <span className="min-w-0 flex-1 truncate">{entry.request.url}</span>
                    <span className={cn("font-semibold", entry.status >= 200 && entry.status < 300 ? "text-primary" : "text-danger")}>
                      {entry.status || "—"}
                    </span>
                    <span className="w-14 text-end whitespace-nowrap text-muted-foreground tabular-nums">{entry.time} ms</span>
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <p className="px-2 text-sm text-muted-foreground">{t.inspector.historyEmpty}</p>
          )}
        </div>
      </section>
    </div>
  );
}

function Explain({
  request,
  result,
  note,
  next,
}: {
  request: ApiRequest;
  result: Result;
  note?: string;
  next: React.ReactNode;
}) {
  const { status, statusText, body, size, phases, time } = result;
  const ok = status >= 200 && status < 300;
  const data = body.data;
  return (
    <>
      <ol className="relative space-y-5 ps-6 before:absolute before:inset-y-2 before:start-[5px] before:w-px before:bg-border-strong">
        <Step i={0} title={t.inspector.asked} dot="bg-primary">
          <p className="mono text-[13px] break-all" dir="ltr">
            <Method name={request.method} className="text-[13px]" /> {request.url}
          </p>
          <p>{t.inspector.methods[request.method]}</p>
        </Step>
        <Step i={1} title={t.inspector.answered} dot={ok ? "bg-primary" : "bg-danger"}>
          <p className={cn("mono text-[13px] font-semibold", ok ? "text-primary" : "text-danger")} dir="ltr">
            {status || "—"} {statusText}
          </p>
          <p>{t.inspector.statuses[status] ?? t.inspector.otherStatus}</p>
        </Step>
        {ok && data && typeof data === "object" ? (
          <Step i={2} title={t.inspector.received} dot="bg-primary">
            <p>
              {Array.isArray(data) ? t.inspector.list(data.length) : t.inspector.fields(Object.keys(data).length)}, {formatBytes(size)}
            </p>
            {note ? <p>{note}</p> : null}
          </Step>
        ) : null}
      </ol>

      {phases ? (
        <section className="rise mt-7 border-t border-border pt-5" style={{ "--i": 3 } as React.CSSProperties}>
          <h2 className="flex justify-between font-sans text-sm font-semibold tracking-normal">
            {t.inspector.timing} <span className="mono font-normal text-muted-foreground">{time} ms</span>
          </h2>
          <ul className="mt-3 space-y-2.5 text-[13px]">
            {(["setup", "server", "download"] as const).map((phase) => {
              const total = phases.setup + phases.server + phases.download || 1;
              return (
                <li key={phase}>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t.inspector.phases[phase]}</span>
                    <span className="mono text-xs tabular-nums">{phases[phase]} ms</span>
                  </div>
                  <div aria-hidden className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-3">
                    <div className="grow h-full rounded-full bg-primary" style={{ width: `${Math.max(1.5, (phases[phase] / total) * 100)}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
      {next}
    </>
  );
}

/** One or two requests worth sending from here. */
function Suggestions({ items, onPick }: { items: Suggestion[]; onPick: (item: Suggestion) => void }) {
  return (
    <section className="rise mt-6 border-t border-border pt-5" style={{ "--i": 4 } as React.CSSProperties}>
      <h2 className="font-sans text-sm font-semibold tracking-normal">{t.inspector.next}</h2>
      <ul className="mt-2.5 space-y-2">
        {items.map((item) => (
          <li key={item.label}>
            <button
              type="button"
              onClick={() => onPick(item)}
              className="press group flex w-full items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-start hover:border-primary"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-sm leading-snug font-medium">{item.label}</span>
                <span dir="ltr" className="mono mt-0.5 block truncate text-xs text-muted-foreground">
                  <Method name={item.request.method} /> {item.request.url}
                </span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The essentials of a project, kept in view while its story scrolls. */
function ProjectFacts({ project, next }: { project: Project; next: React.ReactNode }) {
  const { live, github, demoVideo } = project.links;
  const links = [
    { ...live, text: live.label ?? t.inspector.project.live },
    { ...github, text: github.label ?? t.inspector.project.code },
    { ...demoVideo, text: demoVideo.label ?? t.inspector.project.video },
  ].filter((l) => l.available && l.url);
  return (
    <div className="rise">
      <ProjectStatusBadge status={project.status} />
      <h2 className="mt-1 text-xl font-semibold">{project.shortName ?? project.name}</h2>
      <p className="mt-1 text-sm leading-snug text-muted-foreground">{project.role}</p>

      {links.length ? (
        <ul className="mt-4 divide-y divide-border border-y border-border text-sm font-medium">
          {links.map(({ text, url }) => (
            <li key={text}>
              <a href={url} target="_blank" rel="noreferrer noopener" className="flex items-center justify-between py-2.5 hover:text-primary">
                {text}
                <ExternalLink className="size-4 text-muted-foreground" />
              </a>
            </li>
          ))}
        </ul>
      ) : null}

      <h3 className="mt-5 font-sans text-sm font-semibold tracking-normal">{t.projects.stack}</h3>
      <ul className="mt-2.5 flex flex-wrap gap-1.5">
        {project.stack.map((tech) => (
          <li key={tech}>
            <Link
              href={`/projects?stack=${encodeURIComponent(tech)}`}
              className="press inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1 text-[13px] hover:border-primary"
            >
              <TechIcon name={tech} className="size-3.5" />
              {tech}
            </Link>
          </li>
        ))}
      </ul>
      {next}
    </div>
  );
}

function Step({ i, title, dot, children }: { i: number; title: string; dot: string; children: React.ReactNode }) {
  return (
    <li className="rise relative space-y-1 text-[15px] leading-snug text-muted-foreground" style={{ "--i": i } as React.CSSProperties}>
      <span aria-hidden className={cn("absolute -start-6 top-1.5 size-[11px] rounded-full ring-4 ring-surface", dot)} />
      <h2 className="font-sans text-sm font-semibold tracking-normal text-foreground">{title}</h2>
      {children}
    </li>
  );
}

function Snippet({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          navigator.clipboard.writeText(text).then(
            () => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1600);
            },
            () => {}, // Clipboard blocked: leave the button as it was.
          );
        }}
        className="press btn-quiet mb-3 inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium"
      >
        {copied ? <Check className="size-3.5 text-primary" /> : <Copy className="size-3.5" />}
        {copied ? t.inspector.copied : t.inspector.copy}
      </button>
      <pre dir="ltr" className="text-xs leading-relaxed break-words whitespace-pre-wrap">{text}</pre>
    </>
  );
}

function snippet({ method, url }: ApiRequest, body: unknown) {
  const full = `${SITE_URL}${url}`;
  if (method === "GET" || method === "DELETE") {
    const flag = method === "GET" ? "" : `-X ${method} `;
    const options = method === "GET" ? "" : `, { method: "${method}" }`;
    return `# Terminal\ncurl ${flag}"${full}"\n\n// JavaScript\nconst res = await fetch("${full}"${options});\nconst { data } = await res.json();`;
  }
  const json = JSON.stringify(body ?? { name: "Ada", email: "ada@example.com", message: "Hello!" }).replaceAll("'", "'\\''");
  return `# Terminal\ncurl -X ${method} "${full}" \\\n  -H "Content-Type: application/json" \\\n  -d '${json}'`;
}

export const formatBytes = (n: number) => (n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1)} KB`);

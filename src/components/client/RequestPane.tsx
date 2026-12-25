"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, X } from "lucide-react";
import { DISCOVERABLE } from "@/lib/discovery";
import { t } from "@/lib/i18n";
import { projects } from "@/lib/seed/projects";
import { METHODS, PAGES, type HttpMethod } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { isForm, useClient } from "./ClientProvider";
import { METHOD_COLOR, Method } from "./Method";
import { bodyFor } from "./RequestList";

/** Suggestions for the address field: everything that isn't a secret. */
const KNOWN_URLS = [
  ...DISCOVERABLE.filter((r) => !r.secret).map((r) => r.url),
  ...projects.map((p) => `/api/projects/${p.id}`),
];

/** Open pages as tabs, and the request behind the one you're looking at. */
export function RequestPane() {
  const { sendId, loading, request } = useClient();
  return (
    <section
      aria-label={t.request.label}
      className="pane pane-bar relative z-20 md:sticky md:top-14 border-b border-border bg-background/95 backdrop-blur-xl print:hidden"
      style={{ "--signal": request.method === "POST" ? "var(--post)" : "var(--primary)" } as React.CSSProperties}
    >
      <Tabs />
      <div className="px-3 py-1.5 sm:px-5 md:py-2.5">
        {/* Remounts with each request, so the fields always start from it. */}
        <RequestForm key={sendId} />
      </div>
      <span key={`signal-${sendId}`} aria-hidden className="signal !inset-x-0 !top-auto -bottom-px" data-busy={loading || undefined} />
    </section>
  );
}

function RequestForm() {
  const { request, sentBody, go, detached } = useClient();
  const [method, setMethod] = useState<HttpMethod>(request.method);
  const [url, setUrl] = useState(request.url);
  const [body, setBody] = useState(() => pretty(sentBody ?? bodyFor(request)));
  const [invalid, setInvalid] = useState(false);

  const path = `/${url.trim().replace(/^\/+/, "")}`;
  const next = { method, url: path };
  const hasBody = (method === "POST" || method === "PATCH") && !isForm(next);
  // A page that sent this itself already shows what it sent.
  const editsBody = hasBody && (detached || method !== request.method);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (path === "/") return;
        if (!hasBody) return go(next);
        try {
          go(next, body.trim() ? JSON.parse(body) : undefined);
        } catch {
          setInvalid(true);
        }
      }}
    >
      <div dir="ltr" className="mono flex h-10 items-center md:h-11 rounded-lg border border-border-strong bg-surface p-1 text-sm transition-shadow focus-within:border-primary focus-within:shadow-[0_0_0_4px_color-mix(in_oklab,var(--primary)_16%,transparent)]">
        <select
          aria-label={t.request.method}
          value={method}
          onChange={(e) => {
            const chosen = e.target.value as HttpMethod;
            setMethod(chosen);
            setBody(pretty(bodyFor({ method: chosen, url: path })));
          }}
          className={cn("h-8 cursor-pointer rounded-md bg-surface-2 md:h-9 px-2 font-semibold", METHOD_COLOR[method])}
        >
          {METHODS.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <div className="min-w-0 flex-1">
          <input
            aria-label={t.request.url}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            list="known-urls"
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            className="typed h-8 w-full md:h-9 bg-transparent px-3 text-base outline-none sm:text-sm"
            style={{ "--chars": request.url.length + 3 } as React.CSSProperties}
          />
        </div>
        <datalist id="known-urls">
          {[...new Set(KNOWN_URLS)].map((known) => (
            <option key={known} value={known} />
          ))}
        </datalist>
        <button
          type="submit"
          className={cn(
            "press inline-flex h-8 shrink-0 md:h-9 items-center gap-1.5 rounded-md px-3 font-sans font-semibold sm:px-5",
            method === "POST" ? "bg-post text-post-foreground hover:brightness-110" : "btn-primary",
          )}
        >
          {t.request.send}
          <ArrowUp className="size-4 max-sm:hidden" />
        </button>
      </div>

      {editsBody ? (
        <label className="mt-2 block">
          <span className="text-[13px] font-medium text-muted-foreground">{t.request.body}</span>
          <textarea
            dir="ltr"
            value={body}
            onChange={(e) => {
              setBody(e.target.value);
              setInvalid(false);
            }}
            rows={2}
            spellCheck={false}
            aria-invalid={invalid}
            className={cn(
              "mono field-sizing-content mt-1 block max-h-40 w-full resize-none rounded-lg border bg-surface px-3 py-2 text-[13px] leading-relaxed outline-none focus:border-post",
              invalid ? "border-danger" : "border-border-strong",
            )}
          />
          {invalid ? <span role="alert" className="mt-1 block text-[13px] text-danger">{t.request.badJson}</span> : null}
        </label>
      ) : null}
    </form>
  );
}

const pretty = (value: unknown) => (value === undefined ? "" : JSON.stringify(value));

function tabName(path: string) {
  const page = PAGES.find((p) => p.path === path);
  if (page) return { name: t.nav[page.key], method: page.request.method };
  const project = projects.find((p) => path === `/projects/${p.slug}`);
  return { name: project?.shortName ?? project?.name ?? path, method: "GET" as const };
}

function Tabs() {
  const pathname = usePathname();
  const { tabs, closeTab, detached, returnToPage } = useClient();
  return (
    <ul aria-label={t.request.tabs} className="flex h-10 items-stretch overflow-x-auto border-b border-border bg-surface-2/60 [scrollbar-width:none] max-md:hidden">
      {tabs.map((path) => {
        const { name, method } = tabName(path);
        const active = path === pathname;
        return (
          <li
            key={path}
            className={cn(
              "group relative flex max-w-52 min-w-0 shrink-0 items-center border-e border-border transition-colors",
              active ? "bg-background after:absolute after:inset-x-0 after:top-0 after:h-0.5 after:bg-primary" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Link
              href={path}
              onClick={() => active && detached && returnToPage()}
              className={cn("flex h-full min-w-0 items-center gap-2 ps-4 text-sm font-medium -outline-offset-3", tabs.length > 1 ? "pe-1" : "pe-4")}
            >
              <Method name={method} />
              <span className="truncate">{name}</span>
            </Link>
            {tabs.length > 1 ? (
              <button
                type="button"
                onClick={() => closeTab(path)}
                aria-label={t.request.closeTab(name)}
                className="me-1.5 grid size-6 shrink-0 place-items-center rounded text-muted-foreground hover:bg-surface-3 hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Github, Linkedin, Mail } from "lucide-react";
import { HIDDEN_ROUTES, keyOf } from "@/lib/discovery";
import { t } from "@/lib/i18n";
import { projectPath } from "@/lib/projects";
import { projects } from "@/lib/seed/projects";
import { PAGES, type ApiRequest, type HttpMethod, type PageKey } from "@/lib/routes";
import { profile } from "@/lib/seed/profile";
import { cn } from "@/lib/utils";
import { useClient } from "./ClientProvider";
import { Method } from "./Method";

const page = (key: PageKey) => PAGES.find((p) => p.key === key)!;
const FIRST: PageKey[] = ["home", "services", "experience", "skills", "about"];
const LOGIN: ApiRequest = { method: "POST", url: "/api/auth/login" };

const LINKS = [
  { href: `mailto:${profile.email}`, label: t.about.email, icon: Mail },
  { href: profile.github, label: "GitHub", icon: Github },
  { href: profile.linkedin, label: "LinkedIn", icon: Linkedin },
];

/** Every request on the site. The sidebar, and the menu on smaller screens. */
export function RequestList({ onPick }: { onPick?: () => void }) {
  const { request, go, detached, discovery } = useClient();

  const sendRaw = (route: ApiRequest) => {
    onPick?.();
    go(route, bodyFor(route));
  };
  const showing = (route: ApiRequest) =>
    detached && request.method === route.method && request.url === route.url;

  return (
    <nav aria-label={t.side.label} className="flex min-h-full flex-col gap-6 px-3 py-5">
      <Group title={t.side.pages}>
        {FIRST.map((key) => (
          <PageRow key={key} method={page(key).request.method} path={page(key).path} onPick={onPick}>
            {t.nav[key]}
          </PageRow>
        ))}
      </Group>

      <Group title={t.side.projects}>
        <PageRow method="GET" path="/projects" onPick={onPick}>
          {t.side.all}
        </PageRow>
        {projects.map((p) => (
          <PageRow key={p.slug} method="GET" path={projectPath(p)} onPick={onPick} nested>
            {p.shortName ?? p.name}
          </PageRow>
        ))}
      </Group>

      <Group title={t.side.tryIt}>
        <PageRow method="GET" path="/playground" onPick={onPick}>
          {t.nav.playground}
        </PageRow>
        <PageRow method="POST" path="/contact" onPick={onPick}>
          {t.nav.contact}
        </PageRow>
        <li>
          <button type="button" aria-pressed={showing(LOGIN)} onClick={() => sendRaw(LOGIN)} className={row(showing(LOGIN))}>
            <Method name="POST" className="w-9 shrink-0" />
            {t.side.login}
          </button>
        </li>
      </Group>

      <Group title={t.side.hidden} aside={`${discovery.count}/${discovery.total}`}>
        {HIDDEN_ROUTES.map((route) =>
          discovery.discovered.has(keyOf(route.method, route.url)) ? (
            <li key={route.url}>
              <button type="button" aria-pressed={showing(route)} onClick={() => sendRaw(route)} className={cn(row(showing(route)), "pop")}>
                <Method name={route.method} className="w-9 shrink-0" />
                <span className="mono truncate text-[13px]" dir="ltr">{route.url}</span>
              </button>
            </li>
          ) : (
            <li key={route.url} className="flex items-center gap-2 px-2.5 py-1.5 text-sm text-muted-foreground">
              <span aria-hidden className="mono w-9 shrink-0 text-xs">•••</span>
              {t.side.unknown}
            </li>
          ),
        )}
        <li className="px-2.5 pt-1.5 text-[13px] leading-snug text-muted-foreground">{t.side.hint}</li>
      </Group>

      <div className="mt-auto border-t border-border px-2.5 pt-4">
        <p className="flex items-center gap-2.5 text-sm font-medium text-primary">
          <span aria-hidden className="live-dot" />
          {t.home.available}
        </p>
        <ul className="-ms-2 mt-2 flex">
          {LINKS.map(({ href, label, icon: Icon }) => (
            <li key={label}>
              <a
                href={href}
                {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer noopener" } : {})}
                aria-label={label}
                title={label}
                className="press grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-surface-2 hover:text-foreground"
              >
                <Icon className="size-4.5" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

const row = (active: boolean) =>
  cn(
    "relative flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-start text-[15px] transition-colors",
    active
      ? "bg-surface-3 font-semibold before:absolute before:inset-y-1.5 before:start-0 before:w-0.75 before:rounded-full before:bg-primary"
      : "text-foreground/85 hover:bg-surface-2 hover:text-foreground",
  );

function PageRow({
  method,
  path,
  nested,
  onPick,
  children,
}: {
  method: HttpMethod;
  path: string;
  nested?: boolean;
  onPick?: () => void;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { detached, returnToPage } = useClient();
  const here = pathname === path;
  return (
    <li className={cn(nested && "ms-4 border-s border-border ps-1.5")}>
      <Link
        href={path}
        aria-current={here && !detached ? "page" : undefined}
        onClick={() => {
          onPick?.();
          // Already the address, so the router won't move; bring the page back.
          if (here && detached) returnToPage();
        }}
        className={row(here && !detached)}
      >
        <Method name={method} className="w-9 shrink-0" />
        <span className="truncate">{children}</span>
      </Link>
    </li>
  );
}

function Group({ title, aside, children }: { title: string; aside?: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1 flex justify-between px-2.5 text-[13px] font-medium text-muted-foreground">
        {title}
        {aside ? <span className="tabular-nums">{aside}</span> : null}
      </p>
      <ul className="space-y-0.5">{children}</ul>
    </div>
  );
}

/** Something sensible to send, so every request can be tried straight away. */
export function bodyFor({ method, url }: ApiRequest): unknown {
  if (method === "PATCH") return { id: 1, role: "admin" };
  if (method !== "POST") return undefined;
  if (url === LOGIN.url) return { email: "you@example.com", password: "please" };
  return { name: t.playground.placeholder };
}

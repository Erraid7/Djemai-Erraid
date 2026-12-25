"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Coffee, Fingerprint, Github, KeyRound, Linkedin, Lock, LockOpen, Mail, type LucideIcon } from "lucide-react";
import { Star } from "@/components/site/Star";
import { Tiles } from "@/components/site/Tiles";
import { HIDDEN_ROUTES, keyOf } from "@/lib/discovery";
import { t } from "@/lib/i18n";
import { isOnline, projectPath } from "@/lib/projects";
import { projects } from "@/lib/seed/projects";
import { PAGES, type ApiRequest, type HttpMethod, type PageKey } from "@/lib/routes";
import { profile } from "@/lib/seed/profile";
import { cn } from "@/lib/utils";
import { useClient } from "./ClientProvider";
import { Method } from "./Method";
import { PAGE_ICONS } from "./pageIcons";

const page = (key: PageKey) => PAGES.find((p) => p.key === key)!;
const FIRST: PageKey[] = ["home", "services", "experience", "skills", "about"];
const LOGIN: ApiRequest = { method: "POST", url: "/api/auth/login" };

const LINKS = [
  { href: `mailto:${profile.email}`, label: t.about.email, icon: Mail },
  { href: profile.github, label: "GitHub", icon: Github },
  { href: profile.linkedin, label: "LinkedIn", icon: Linkedin },
];

const FOUND_ICONS: Record<string, LucideIcon> = {
  "/api/whoami": Fingerprint,
  "/api/coffee": Coffee,
  "/api/secret": LockOpen,
};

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
    <nav aria-label={t.side.label} className="flex min-h-full flex-col gap-3 px-3 py-3">
      <Group title={t.side.pages}>
        {FIRST.map((key) => (
          <PageRow key={key} page={key} onPick={onPick} />
        ))}
      </Group>

      <Group title={t.side.projects} aside={projects.length}>
        <PageRow page="projects" label={t.side.all} onPick={onPick} />
        {projects.map((p) => (
          <LinkRow key={p.slug} method="GET" path={projectPath(p)} onPick={onPick} mark={p.name[0]} online={isOnline(p)}>
            {p.shortName ?? p.name}
          </LinkRow>
        ))}
      </Group>

      <Group title={t.side.tryIt}>
        <PageRow page="playground" onPick={onPick} />
        <PageRow page="contact" onPick={onPick} />
        <li>
          <button type="button" aria-pressed={showing(LOGIN)} onClick={() => sendRaw(LOGIN)} className={row(showing(LOGIN))}>
            <RowContent method="POST" here={showing(LOGIN)} mark={<KeyRound />}>
              {t.side.login}
            </RowContent>
          </button>
        </li>
      </Group>

      <section className="rounded-xl border border-border bg-background p-3">
        <p className="flex justify-between text-sm font-semibold">
          {t.side.hidden}
          <span className="font-normal text-muted-foreground tabular-nums">{`${discovery.count}/${discovery.total}`}</span>
        </p>
        <ul className="mt-2.5 flex gap-2.5">
          {HIDDEN_ROUTES.map((route) => {
            const Found = FOUND_ICONS[route.url] ?? KeyRound;
            return discovery.discovered.has(keyOf(route.method, route.url)) ? (
              <li key={route.url}>
                <button
                  type="button"
                  aria-label={`${route.method} ${route.url}`}
                  title={`${route.method} ${route.url}`}
                  aria-pressed={showing(route)}
                  onClick={() => sendRaw(route)}
                  className="press block rounded-md"
                >
                  <Star className={cn("star-on size-9 fill-primary stroke-primary text-primary-foreground", showing(route) && "star-glow")}>
                    <Found className="size-4" />
                  </Star>
                </button>
              </li>
            ) : (
              <li key={route.url} title={t.side.unknown}>
                <Star className="size-9 fill-none stroke-border-strong text-muted-foreground">
                  <Lock className="size-3.5" />
                </Star>
                <span className="sr-only">{t.side.unknown}</span>
              </li>
            );
          })}
        </ul>
        <p className="mt-2.5 text-[13px] leading-snug text-muted-foreground">
          {discovery.count === discovery.total ? t.toast.all : t.side.hint}
        </p>
      </section>

      <div className="relative isolate mt-auto overflow-hidden rounded-xl border border-primary/40 bg-surface-2 p-3">
        <Tiles lit={0} scale={0.42} className="tiles-side" />
        <p className="flex items-center gap-2.5 text-sm font-medium text-primary">
          <span aria-hidden className="live-dot" />
          {t.home.available}
        </p>
        <ul className="-ms-2 -mb-1.5 mt-1 flex">
          {LINKS.map(({ href, label, icon: Icon }) => (
            <li key={label}>
              <a
                href={href}
                {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer noopener" } : {})}
                aria-label={label}
                title={label}
                className="press grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-surface-3 hover:text-foreground"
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
    "group/row flex h-8 w-full items-center gap-2.5 rounded-lg px-2.5 text-start text-[15px] transition-colors max-lg:h-10",
    active
      ? "bg-primary/12 font-semibold inset-ring inset-ring-primary/35"
      : "text-foreground/85 hover:bg-surface-2 hover:text-foreground",
  );

/** A page's row, with its own icon. */
function PageRow({ page: key, label, onPick }: { page: PageKey; label?: string; onPick?: () => void }) {
  const { path, request } = page(key);
  const Icon = PAGE_ICONS[key];
  return (
    <LinkRow method={request.method} path={path} onPick={onPick} mark={<Icon />}>
      {label ?? t.nav[key]}
    </LinkRow>
  );
}

function LinkRow({
  path,
  onPick,
  ...content
}: Omit<React.ComponentProps<typeof RowContent>, "here"> & { path: string; onPick?: () => void }) {
  const pathname = usePathname();
  const { detached, returnToPage } = useClient();
  const here = pathname === path && !detached;
  return (
    <li>
      <Link
        href={path}
        aria-current={here ? "page" : undefined}
        onClick={() => {
          onPick?.();
          // Already the address, so the router won't move; bring the page back.
          if (pathname === path && detached) returnToPage();
        }}
        className={row(here)}
      >
        <RowContent {...content} here={here} />
      </Link>
    </li>
  );
}

/** An icon, or an initial in a star. Whichever is open sits in a lit star. */
function RowContent({
  method,
  mark,
  online,
  here,
  children,
}: {
  method: HttpMethod;
  mark: React.ReactNode;
  online?: boolean;
  here: boolean;
  children: React.ReactNode;
}) {
  const initial = typeof mark === "string";
  return (
    <>
      {here || initial ? (
        <Star
          className={cn(
            "font-display text-[11px] font-bold [&_svg.lucide]:size-3.5",
            here
              ? "star-on star-glow fill-primary stroke-primary text-primary-foreground"
              : "fill-primary/10 stroke-primary/50 text-primary transition-transform duration-500 ease-out-expo group-hover/row:rotate-45",
          )}
        >
          <span className={cn("grid", !here && initial && "transition-transform duration-500 ease-out-expo group-hover/row:-rotate-45")}>{mark}</span>
        </Star>
      ) : (
        <span aria-hidden className="grid size-6 shrink-0 place-items-center text-muted-foreground transition-colors group-hover/row:text-primary [&>svg]:size-4.5">
          {mark}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {/* Reading is the usual case, so GET only shows when you point at a row. */}
      <span className="relative grid shrink-0 place-items-center justify-items-end">
        {online ? (
          <span title={t.side.online} className="absolute end-0 size-1.5 rounded-full bg-primary transition-opacity group-hover/row:opacity-0 group-focus-visible/row:opacity-0">
            <span className="sr-only">{t.side.online}</span>
          </span>
        ) : null}
        <Method
          name={method}
          className={cn(
            "text-[11px]",
            method === "GET" && "opacity-0 transition-opacity group-hover/row:opacity-100 group-focus-visible/row:opacity-100",
          )}
        />
      </span>
    </>
  );
}

function Group({ title, aside, children }: { title: string; aside?: number; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1 flex justify-between px-2.5 text-[13px] font-medium text-muted-foreground">
        {title}
        {aside ? <span className="tabular-nums">{aside}</span> : null}
      </p>
      <ul>{children}</ul>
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

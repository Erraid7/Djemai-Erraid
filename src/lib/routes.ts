import { projectPath } from "@/lib/projects";
import { projects } from "@/lib/seed/projects";

/**
 * The one table linking website pages to the API requests behind them.
 *
 * Opening a page shows its request in the bar; sending a request opens its
 * page. Both directions read from here, so they can't disagree.
 */
export const METHODS = ["GET", "POST", "PATCH", "DELETE"] as const;
export type HttpMethod = (typeof METHODS)[number];
export type ApiRequest = { method: HttpMethod; url: string };

export type PageKey =
  | "home"
  | "projects"
  | "services"
  | "skills"
  | "experience"
  | "about"
  | "playground"
  | "contact";

export const PAGES: { key: PageKey; path: string; request: ApiRequest }[] = [
  { key: "home", path: "/", request: { method: "GET", url: "/api/home" } },
  { key: "projects", path: "/projects", request: { method: "GET", url: "/api/projects" } },
  { key: "services", path: "/services", request: { method: "GET", url: "/api/services" } },
  { key: "skills", path: "/skills", request: { method: "GET", url: "/api/skills" } },
  { key: "experience", path: "/experience", request: { method: "GET", url: "/api/experience" } },
  { key: "about", path: "/about", request: { method: "GET", url: "/api/about" } },
  {
    key: "playground",
    path: "/playground",
    request: { method: "GET", url: "/api/playground/products" },
  },
  { key: "contact", path: "/contact", request: { method: "POST", url: "/api/contact" } },
];

const trim = (path: string) => (path.length > 1 ? path.replace(/\/+$/, "") : path);

/** The request behind a page. An unknown page maps to a request that 404s. */
export function requestForPage(pathname: string, stack?: string | null): ApiRequest {
  const path = trim(pathname);
  const page = PAGES.find((p) => p.path === path);
  if (page?.key === "projects" && stack) {
    return { method: "GET", url: `/api/projects?stack=${encodeURIComponent(stack)}` };
  }
  return page?.request ?? { method: "GET", url: `/api${path}` };
}

/** The page that shows a request, or null when only the raw response can. */
export function pageForRequest({ method, url }: ApiRequest): string | null {
  const [rawPath = "", query = ""] = url.split("?");
  const path = trim(rawPath);
  const page = PAGES.find((p) => p.request.url === path && p.request.method === method);
  if (page) {
    const stack = page.key === "projects" && new URLSearchParams(query).get("stack");
    return stack ? `${page.path}?stack=${encodeURIComponent(stack)}` : page.path;
  }
  const id = method === "GET" && path.match(/^\/api\/projects\/([^/]+)$/)?.[1];
  const project = id && projects.find((p) => p.slug === id || String(p.id) === id);
  return project ? projectPath(project) : null;
}

/**
 * Reads what someone typed as a request: "/api/coffee", "GET /api/skills", or
 * the "#GET:/api/projects/2" links that earlier versions of this site used.
 */
export function parseRequest(text: string): ApiRequest | null {
  const m = text.trim().match(/^#?(?:(GET|POST|PATCH|DELETE)[:\s]\s*)?(\/api\/\S*)$/i);
  if (!m) return null;
  return { method: (m[1]?.toUpperCase() as HttpMethod) ?? "GET", url: m[2]! };
}

"use client";

import {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDiscovery, type DiscoveryState } from "@/hooks/useDiscovery";
import { pageForRequest, parseRequest, requestForPage, type ApiRequest } from "@/lib/routes";
import { PLAYGROUND_URL } from "@/lib/playground";
import { followSystemTheme } from "@/lib/theme";
import type { ApiEnvelope } from "@/lib/types";

export type Result = {
  status: number;
  statusText: string;
  /** Milliseconds, measured in the browser. */
  time: number;
  /** Where that time went, from the browser's own network timings. */
  phases: { setup: number; server: number; download: number } | null;
  /** Bytes of response body. */
  size: number;
  headers: Record<string, string>;
  body: ApiEnvelope<unknown>;
};

export type LogEntry = {
  id: number;
  request: ApiRequest;
  body: unknown;
  status: number;
  time: number;
};
type View = "page" | "json";

type Client = {
  /** What the request bar shows. */
  request: ApiRequest;
  /** What was sent with it, if anything. */
  sentBody: unknown;
  /** Null while in flight, and for a form that hasn't been sent yet. */
  result: Result | null;
  loading: boolean;
  /** Changes with every request, to replay the bar's animation. */
  sendId: number;
  /** Sends a request. Resolves to null if a newer one overtook it. */
  send: (request: ApiRequest, body?: unknown) => Promise<Result | null>;
  /** Sends a request in the background: logged, but not shown in the bar. */
  probe: (request: ApiRequest, body?: unknown) => Promise<Result>;
  /** Opens the page that shows a request, or its raw response if there is none. */
  go: (request: ApiRequest, body?: unknown) => void;
  /** Show the current page again, after a request that has none. */
  returnToPage: () => void;
  /** True while showing a response that has no page of its own. */
  detached: boolean;
  view: View;
  setView: (view: View) => void;
  /** Every request this visit, newest first. */
  log: LogEntry[];
  /** Pages open as tabs. */
  tabs: string[];
  closeTab: (path: string) => void;
  /** Null when search is closed; otherwise what it opens with. */
  search: string | null;
  setSearch: (query: string | null) => void;
  discovery: DiscoveryState;
};

const Context = createContext<Client | null>(null);

export function useClient() {
  const client = useContext(Context);
  if (!client) throw new Error("useClient needs a ClientProvider above it");
  return client;
}

export const isForm = (r: ApiRequest) => r.method === "POST" && r.url === "/api/contact";
const LOG_LIMIT = 50;
const TAB_LIMIT = 8;

/**
 * What the bar shows before React has loaded. Every missing page is served the
 * same prebuilt HTML, so it can't mention the address that was asked for.
 */
function firstRequest(pathname: string): ApiRequest {
  const request = requestForPage(pathname);
  return pageForRequest(request) ? request : { method: "GET", url: "/api" };
}

export function ClientProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [request, setRequest] = useState<ApiRequest>(() => firstRequest(pathname));
  const [sentBody, setSentBody] = useState<unknown>();
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [sendId, setSendId] = useState(0);
  const [detached, setDetached] = useState(false);
  const [view, setView] = useState<View>("page");
  const [log, setLog] = useState<LogEntry[]>([]);
  const [tabs, setTabs] = useState<string[]>(() =>
    pageForRequest(requestForPage(pathname)) ? [pathname] : [],
  );
  const [search, setSearch] = useState<string | null>(null);
  const discovery = useDiscovery();
  const { record } = discovery;

  // Only the newest request may update the screen, so a slow answer can't
  // replace the one for a page the visitor has since moved on to.
  const latest = useRef(0);
  const logId = useRef(0);

  const probe = useCallback(
    async (next: ApiRequest, body?: unknown) => {
      const answer = await exchange(next, body);
      const entry = { id: ++logId.current, request: next, body, status: answer.status, time: answer.time };
      setLog((entries) => [entry, ...entries].slice(0, LOG_LIMIT));
      record(next.method, next.url, answer.status);
      return answer;
    },
    [record],
  );

  const show = useCallback((next: ApiRequest, body?: unknown) => {
    setRequest(next);
    setSentBody(body);
    setResult(null);
    setSendId(++latest.current);
  }, []);

  const send = useCallback(
    async (next: ApiRequest, body?: unknown) => {
      show(next, body);
      const id = latest.current;
      setLoading(true);
      const answer = await probe(next, body);
      if (id !== latest.current) return null;
      setResult(answer);
      setLoading(false);
      return answer;
    },
    [probe, show],
  );

  /** Mirror a page in the bar. A form waits to be filled in and sent. */
  const mirror = useCallback(
    (next: ApiRequest) => {
      setDetached(false);
      if (!isForm(next)) return void send(next);
      show(next);
      setLoading(false);
    },
    [send, show],
  );

  const onPage = useCallback(
    (path: string, next: ApiRequest) => {
      setView("page");
      setTabs((open) => (open.includes(path) ? open : [...open, path].slice(-TAB_LIMIT)));
      mirror(next);
    },
    [mirror],
  );

  const go = useCallback(
    (next: ApiRequest, body?: unknown) => {
      const page = pageForRequest(next);
      if (next.url === PLAYGROUND_URL && location.pathname === "/playground") {
        // The page itself shows the result of every method.
        setDetached(false);
        setView("page");
        void send(next, body);
      } else if (!page) {
        setDetached(true);
        setView("page");
        window.scrollTo(0, 0);
        void send(next, body);
      } else if (isForm(next) && location.pathname === page) {
        // The request needs the form's contents, so send it from there.
        setDetached(false);
        document.querySelector<HTMLFormElement>("#contact-form")?.requestSubmit();
      } else if (page === location.pathname + location.search) {
        mirror(next);
      } else {
        router.push(page);
      }
    },
    [mirror, router, send],
  );

  const returnToPage = useCallback(() => {
    mirror(requestForPage(location.pathname, new URLSearchParams(location.search).get("stack")));
  }, [mirror]);

  const closeTab = useCallback(
    (path: string) => {
      const left = tabs.filter((tab) => tab !== path);
      setTabs(left);
      if (path === pathname) router.push(left[Math.max(0, tabs.indexOf(path) - 1)] ?? "/");
    },
    [pathname, router, tabs],
  );

  useEffect(followSystemTheme, []);

  const value = useMemo(
    () => ({
      request, sentBody, result, loading, sendId, send, probe, go, returnToPage, detached,
      view, setView, log, tabs, closeTab, search, setSearch, discovery,
    }),
    [request, sentBody, result, loading, sendId, send, probe, go, returnToPage, detached,
      view, log, tabs, closeTab, search, discovery],
  );

  return (
    <Context.Provider value={value}>
      {/* useSearchParams needs its own boundary so pages stay static. */}
      <Suspense>
        <PageWatcher onPage={onPage} onLink={go} />
      </Suspense>
      {children}
    </Context.Provider>
  );
}

function PageWatcher({
  onPage,
  onLink,
}: {
  onPage: (path: string, request: ApiRequest) => void;
  onLink: (request: ApiRequest) => void;
}) {
  const pathname = usePathname();
  const stack = useSearchParams().get("stack");

  // React runs effects twice in development; a page should still ask once.
  const shown = useRef<string | null>(null);
  useEffect(() => {
    const address = `${pathname}?${stack ?? ""}`;
    if (shown.current === address) return;
    shown.current = address;
    onPage(pathname, requestForPage(pathname, stack));
  }, [onPage, pathname, stack]);

  // Links like "#GET:/api/projects/2" from earlier versions of the site. The
  // layout's inline script redirects most; this covers the rest.
  useEffect(() => {
    function openHash() {
      const linked = parseRequest(location.hash);
      if (!linked) return;
      history.replaceState(null, "", location.pathname + location.search);
      onLink(linked);
    }
    openHash();
    window.addEventListener("hashchange", openHash);
    return () => window.removeEventListener("hashchange", openHash);
  }, [onLink]);

  return null;
}

function readPhases(url: string): Result["phases"] {
  const entry = performance
    .getEntriesByName(new URL(url, location.href).href, "resource")
    .at(-1) as PerformanceResourceTiming | undefined;
  if (!entry?.responseStart) return null;
  const ms = (from: number, to: number) => Math.max(0, Math.round((to - from) * 10) / 10);
  return {
    setup: ms(entry.startTime, entry.requestStart),
    server: ms(entry.requestStart, entry.responseStart),
    download: ms(entry.responseStart, entry.responseEnd),
  };
}

async function exchange({ method, url }: ApiRequest, body?: unknown): Promise<Result> {
  const start = performance.now();
  const finish = (envelope: ApiEnvelope<unknown>, size = 0, headers = {}): Result => ({
    status: envelope.status,
    statusText: envelope.statusText,
    time: Math.max(1, Math.round(performance.now() - start)),
    phases: size ? readPhases(url) : null,
    size,
    headers,
    body: envelope,
  });

  try {
    const hasBody = method !== "GET" && body !== undefined;
    const res = await fetch(url, {
      method,
      headers: hasBody ? { "Content-Type": "application/json" } : undefined,
      body: hasBody ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let envelope: ApiEnvelope<unknown>;
    try {
      const json = JSON.parse(text) as Partial<ApiEnvelope<unknown>>;
      envelope = {
        ...json,
        data: json.data,
        status: res.status,
        statusText: json.statusText || res.statusText,
      };
    } catch {
      envelope = {
        status: res.status,
        statusText: res.statusText || (res.status === 404 ? "Not Found" : "Error"),
        data: { error: "There is no JSON at this address." },
      };
    }
    return finish(envelope, new Blob([text]).size, Object.fromEntries(res.headers));
  } catch {
    return finish({
      status: 0,
      statusText: "No connection",
      data: { error: "The request couldn't be sent." },
    });
  }
}

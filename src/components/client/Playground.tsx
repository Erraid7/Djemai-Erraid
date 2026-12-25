"use client";

import { useRef, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { t } from "@/lib/i18n";
import { NAME_LIMIT, PLAYGROUND_URL, STARTING_LIST, type Product, type Role } from "@/lib/playground";
import type { ApiRequest, HttpMethod } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useClient, type Result } from "./ClientProvider";
import { Json } from "./Json";
import { useWhenSeen } from "./LiveRequest";
import { Method, StatusLabel } from "./Method";

type Exchange = { request: ApiRequest; body: unknown; result: Result | null };

/**
 * One small app seen from three sides: the screen, the request and the data.
 *
 * On its own page the request bar and this share one exchange, so sending from
 * either updates both. Embedded elsewhere, it sends quietly in the background.
 */
export function Playground({ embedded }: { embedded?: boolean }) {
  const client = useClient();
  const [own, setOwn] = useState<Exchange | null>(null);
  const [list, setList] = useState<Product[]>(STARTING_LIST);
  const [role, setRole] = useState<Role>("worker");
  const [name, setName] = useState("");

  const shared = client.request.url === PLAYGROUND_URL;
  const exchange: Exchange | null = embedded
    ? own
    : shared
      ? { request: client.request, body: client.sentBody, result: client.result }
      : null;
  // Under the page title when alone, under a section title when embedded.
  const level = embedded ? "h3" : "h2";
  // Loading the list never blocks a click; saving a change does.
  const busy = exchange !== null && exchange.result === null && exchange.request.method !== "GET";

  // A refusal carries an error instead of a list; keep showing the last one.
  const answer = exchange?.result?.body.data;
  if (Array.isArray(answer) && answer !== list) setList(answer as Product[]);

  async function call(method: HttpMethod, body?: unknown) {
    if (busy) return null;
    const request = { method, url: PLAYGROUND_URL };
    if (!embedded) return client.send(request, body);
    setOwn({ request, body, result: null });
    const result = await client.probe(request, body);
    if (Array.isArray(result.body.data)) changed.current = true;
    setOwn({ request, body, result });
    return result;
  }

  // On its own page the request bar loads the list. Embedded, load it quietly,
  // unless a change made in the meantime has already returned a newer one.
  const changed = useRef(false);
  const seen = useWhenSeen(async () => {
    if (!embedded) return;
    const { data } = (await client.probe({ method: "GET", url: PLAYGROUND_URL })).body;
    if (Array.isArray(data) && !changed.current) setList(data as Product[]);
  });

  return (
    <div ref={seen} className="grid grid-cols-1 overflow-hidden rounded-xl border border-border-strong bg-surface shadow-soft @2xl:grid-cols-2 @5xl:grid-cols-[1.15fr_1fr_1fr]">
      <section className="p-5">
        <Heading level={level}>{t.playground.app}</Heading>
        <fieldset className="mt-4 flex items-center gap-2">
          <legend className="float-start me-1 py-1.5 text-[15px] text-muted-foreground">{t.playground.as}</legend>
          {(["worker", "admin"] as const).map((option) => (
            <label
              key={option}
              className="press cursor-pointer rounded-md border border-border-strong px-3 py-1.5 text-[15px] font-medium hover:border-primary has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-[2.5px] has-focus-visible:outline-offset-3 has-focus-visible:outline-primary"
            >
              <input
                type="radio"
                name="role"
                checked={role === option}
                onChange={() => setRole(option)}
                className="sr-only"
              />
              {t.playground.roles[option]}
            </label>
          ))}
        </fieldset>

        <ul className="mt-4 divide-y divide-border border-y border-border">
          {list.map((p) => (
            <li key={p.id} className="flex min-h-12 items-center justify-between gap-3 py-1.5">
              <span className="min-w-0 break-words font-medium">{p.name}</span>
              {p.ordered ? (
                <span className="pop inline-flex shrink-0 items-center gap-1.5 text-[15px] font-medium text-primary">
                  <Check className="size-4" strokeWidth={2.5} />
                  {t.playground.ordered}
                </span>
              ) : (
                <button
                  type="button"
                  aria-disabled={busy}
                  onClick={() => void call("PATCH", { id: p.id, role })}
                  className="press btn-quiet relative shrink-0 rounded-md px-3 py-1.5 text-sm font-medium"
                >
                  {t.playground.order}
                  <span className="sr-only">: {p.name}</span>
                </button>
              )}
            </li>
          ))}
        </ul>

        <form
          className="mt-4 flex gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            const result = await call("POST", { name });
            if (result?.status === 201) setName("");
          }}
        >
          <input
            aria-label={t.playground.name}
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={NAME_LIMIT}
            placeholder={t.playground.placeholder}
            className="h-11 min-w-0 flex-1 rounded-md border border-border-strong bg-background px-3 placeholder:text-muted-foreground"
          />
          <button type="submit" aria-disabled={busy} className="press h-11 shrink-0 rounded-md bg-post px-4 font-semibold text-post-foreground hover:brightness-110">
            {t.playground.flag}
          </button>
        </form>
        <button
          type="button"
          aria-disabled={busy}
          onClick={() => void call("DELETE")}
          className="press mt-3 inline-flex items-center gap-1.5 rounded-md py-1 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
          {t.playground.reset}
        </button>
      </section>

      <section aria-live="polite" className="border-border bg-surface-2 p-5 @max-2xl:border-t @2xl:border-s">
        <Heading level={level}>{t.playground.wire}</Heading>
        {exchange ? <Wire {...exchange} /> : <p className="mt-4 text-muted-foreground">{t.playground.idle}</p>}
      </section>

      <section className="border-border p-5 @max-5xl:border-t @2xl:@max-5xl:col-span-2 @5xl:border-s">
        <Heading level={level}>{t.playground.store}</Heading>
        <table dir="ltr" className="mono mt-4 w-full text-start text-[13px]">
          <thead>
            <tr className="border-b border-border-strong text-muted-foreground">
              {["id", "name", "ordered"].map((column) => (
                <th key={column} scope="col" className="py-1.5 pe-3 text-start font-medium">{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              // The key changes with the row, so an edited row lights up.
              <tr key={`${p.id}-${p.ordered}`} className="row-changed border-b border-border">
                <td className="json-number py-1.5 pe-3">{p.id}</td>
                <td className="json-string py-1.5 pe-3 break-words">{p.name}</td>
                <td className="json-boolean py-1.5">{String(p.ordered)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-sm text-muted-foreground">{t.playground.privateList}</p>
      </section>
    </div>
  );
}

function Wire({ request, body, result }: Exchange) {
  const data = result?.body.data as { error?: string } | Product[] | undefined;
  const refused = data && !Array.isArray(data) ? data.error : null;
  return (
    <div className="mt-4 space-y-4 text-[13px]">
      <p dir="ltr" className="mono break-all">
        <Method name={request.method} className="text-[13px]" /> {request.url}
      </p>
      <div>
        <p className="text-muted-foreground">{t.playground.sent}</p>
        {body === undefined ? <p className="mt-1">{t.playground.nothingSent}</p> : <Json value={body} className="mt-1" />}
      </div>
      <div className="min-h-24">
        <p className="text-muted-foreground">{t.playground.reply}</p>
        {result ? (
          <>
            <StatusLabel result={result} className="mt-1 text-[13px]" />
            <p className={cn("rise mt-2 text-[15px] leading-snug", refused && "font-medium text-danger")}>
              {refused ?? t.inspector.statuses[result.status] ?? t.inspector.otherStatus}
            </p>
          </>
        ) : (
          <p className="mt-1">{t.request.sending}</p>
        )}
      </div>
    </div>
  );
}

function Heading({ level: Level, children }: { level: "h2" | "h3"; children: React.ReactNode }) {
  return <Level className="text-lg font-semibold">{children}</Level>;
}

"use client";

import { useState } from "react";
import { Check, Minus } from "lucide-react";
import { t } from "@/lib/i18n";
import { tours } from "@/lib/seed/tours";
import { TOURS_URL, WISH_LIMIT, type Suggested, type TourAnswer } from "@/lib/tours";
import { cn } from "@/lib/utils";
import { useClient } from "./ClientProvider";

type Turn = { id: number; wish: string; answer: TourAnswer | null; error?: string };

/**
 * A trip assistant you can talk to, next to everything it knows. Seeing the
 * whole list, and why each trip was left out, shows that it can't make one up.
 */
export function TourAssistant() {
  const { probe } = useClient();
  const [wish, setWish] = useState("");
  const [turn, setTurn] = useState<Turn | null>(null);
  const busy = turn !== null && !turn.answer && !turn.error;
  const answer = turn?.answer;

  async function ask(text: string) {
    if (busy || !text.trim()) return;
    setWish(text);
    const id = (turn?.id ?? 0) + 1;
    setTurn({ id, wish: text.trim(), answer: null });
    const { status, body } = await probe({ method: "POST", url: TOURS_URL }, { wish: text });
    setTurn(
      status === 200
        ? { id, wish: text.trim(), answer: body.data as TourAnswer }
        : { id, wish: text.trim(), answer: null, error: (body.data as { error?: string })?.error ?? t.inspector.otherStatus },
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border-strong bg-surface shadow-soft">
      <div className="grid grid-cols-1 @3xl:grid-cols-[1.15fr_1fr]">
        <div className="min-w-0 p-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void ask(wish);
            }}
          >
            <label htmlFor="wish" className="font-semibold">{t.assistant.label}</label>
            <div className="mt-2 flex gap-2">
              <input
                id="wish"
                dir="auto"
                required
                value={wish}
                onChange={(e) => setWish(e.target.value)}
                maxLength={WISH_LIMIT}
                placeholder={t.assistant.placeholder}
                className="h-11 min-w-0 flex-1 rounded-md border border-border-strong bg-background px-3 placeholder:text-muted-foreground"
              />
              <button type="submit" aria-disabled={busy} className="press h-11 shrink-0 rounded-md bg-post px-5 font-semibold text-post-foreground hover:brightness-110">
                {t.assistant.ask}
              </button>
            </div>
          </form>
          <p className="mt-4 text-sm text-muted-foreground">{t.assistant.tryOne}</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {t.assistant.examples.map((example) => (
              <li key={example}>
                <button
                  type="button"
                  dir="auto"
                  aria-disabled={busy}
                  onClick={() => void ask(example)}
                  className="press btn-quiet rounded-lg px-3 py-1.5 text-start text-sm font-medium"
                >
                  {example}
                </button>
              </li>
            ))}
          </ul>

          <div aria-live="polite">
            {turn ? (
              <div key={turn.id} className="mt-6 border-t border-border pt-5">
                {/* The wrapper keeps Arabic on the same side as everything else. */}
                <div className="flex justify-end">
                  <p dir="auto" className="rise max-w-[85%] rounded-xl bg-surface-3 px-4 py-2.5 wrap-break-word">
                    {turn.wish}
                  </p>
                </div>
                {busy ? <p className="mt-4 text-muted-foreground">{t.assistant.asking}</p> : null}
                {turn.error ? <p className="mt-4 font-medium text-danger">{turn.error}</p> : null}
                {answer ? (
                  <>
                    <p lang={answer.language} dir="auto" className="rise mt-4 text-lg leading-relaxed font-medium" style={{ "--i": 2 } as React.CSSProperties}>
                      {answer.reply}
                    </p>
                    {answer.tours.length ? (
                      <ul className="mt-3 divide-y divide-border border-y border-border">
                        {answer.tours.map((tour, i) => (
                          <Suggestion key={tour.id} tour={tour} i={i + 4} />
                        ))}
                      </ul>
                    ) : null}
                  </>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        <div className="min-w-0 border-border bg-surface-2 p-5 @max-3xl:border-t @3xl:border-s">
          {answer ? (
            <div key={turn!.id} className="mb-6">
              <h3 className="text-lg font-semibold">{t.assistant.understood}</h3>
              {answer.understood.length ? (
                <ul className="mt-2.5 flex flex-wrap gap-2">
                  {answer.understood.map((text) => (
                    <li key={text} className="pop rounded-md border border-primary bg-surface px-2.5 py-1 text-sm font-medium">
                      {text}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1.5 text-[15px] text-muted-foreground">{t.assistant.nothing}</p>
              )}
              {answer.ignored.length ? (
                <p className="mt-2.5 text-sm text-muted-foreground">
                  {t.assistant.ignored} <bdi className="font-medium text-foreground">{answer.ignored.join(", ")}</bdi>
                </p>
              ) : null}
            </div>
          ) : null}
          <h3 className="text-lg font-semibold">{t.assistant.list}</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">{t.assistant.listText}</p>
          <ol className="mt-3 divide-y divide-border border-y border-border">
            {tours.map((tour, i) => {
              const verdict = answer?.considered.find((c) => c.id === tour.id);
              return (
                <li key={tour.id} className="flex items-start gap-2.5 py-2 text-[15px] leading-snug">
                  <span aria-hidden className="mt-px grid size-5 shrink-0 place-items-center">
                    {verdict?.suggested ? (
                      <Check className="pop size-4.5 text-primary" strokeWidth={3} />
                    ) : (
                      <Minus className={cn("size-3.5", verdict ? "text-muted-foreground" : "text-border-strong")} />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("transition-colors duration-500", verdict?.suggested ? "font-semibold" : verdict && "text-muted-foreground")}>
                      {tour.name}, {tour.place}
                    </span>
                    {verdict?.suggested || verdict?.reason ? (
                      <span
                        key={turn!.id}
                        className={cn("rise block text-sm", verdict.suggested ? "text-primary" : "text-muted-foreground")}
                        style={{ "--i": i } as React.CSSProperties}
                      >
                        {verdict.suggested ? t.assistant.suggested : <bdi>{verdict.reason}</bdi>}
                      </span>
                    ) : null}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      <p className="border-t border-border px-5 py-3.5 text-sm leading-relaxed text-muted-foreground">{t.assistant.honest}</p>
    </div>
  );
}

function Suggestion({ tour, i }: { tour: Suggested; i: number }) {
  return (
    <li className="rise flex items-start justify-between gap-4 py-3.5" style={{ "--i": i } as React.CSSProperties}>
      <div className="min-w-0">
        <h4 className="font-display text-lg leading-snug font-semibold">{tour.name}</h4>
        <p className="text-[15px] text-muted-foreground">
          {tour.place}, {t.assistant.days(tour.days)}
        </p>
        <p className="mt-1 text-sm">
          {tour.fits.length ? <span className="font-medium text-primary">{tour.fits.join(", ")}</span> : null}
          {tour.lacks.length ? (
            <span className="text-muted-foreground">
              {" "}
              {t.assistant.lacks} {tour.lacks.join(", ")}
            </span>
          ) : null}
        </p>
      </div>
      <p className="shrink-0 font-semibold tabular-nums">{t.assistant.price(tour.price)}</p>
    </li>
  );
}

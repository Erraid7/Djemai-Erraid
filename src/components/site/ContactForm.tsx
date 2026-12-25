"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Loader2, Send } from "lucide-react";
import { useClient } from "@/components/client/ClientProvider";
import { CONTACT_LIMITS, type ContactPayload } from "@/lib/contact";
import { t } from "@/lib/i18n";
import { services } from "@/lib/seed/services";
import { cn } from "@/lib/utils";

const withTopic = (topic: string, message: string) => (topic ? `About: ${topic}\n\n${message}` : message);
const LONGEST_TOPIC = Math.max(...t.contact.topics.map((topic) => withTopic(topic, "").length));

/** "Ask about this" on a service arrives as ?about=<service id>. */
export function ContactFormFromLink() {
  const about = useSearchParams().get("about");
  // Topics start with one per service, in the same order.
  const index = services.findIndex((s) => s.id === about);
  return <ContactForm key={index} topic={t.contact.topics[index]} />;
}

export function ContactForm({ topic }: { topic?: string }) {
  const { send } = useClient();
  const [state, setState] = useState<
    { step: "write" | "sending" } | { step: "failed"; reason: string } | { step: "sent"; email: string }
  >({ step: "write" });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state.step === "sending") return;
    const form = new FormData(e.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "");
    const payload: ContactPayload = {
      name: text("name"),
      email: text("email"),
      message: withTopic(text("topic"), text("message")),
      contact_ref: text("contact_ref"),
    };
    setState({ step: "sending" });
    const result = await send({ method: "POST", url: "/api/contact" }, payload);
    // Null only if something else was requested meanwhile; the visitor has
    // moved on, so just leave the form usable.
    if (!result) return setState({ step: "write" });
    const data = result.body.data as { error?: unknown } | null;
    if (result.status === 202) setState({ step: "sent", email: payload.email });
    else setState({ step: "failed", reason: typeof data?.error === "string" ? data.error : "" });
  }

  if (state.step === "sent") {
    return (
      <div role="status" className="pop flex flex-col items-start rounded-xl border border-primary/50 bg-surface p-8 shadow-soft @xl:p-10">
        <span className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-7" strokeWidth={2.5} />
        </span>
        <h2 className="mt-5 text-3xl font-semibold">{t.contact.sentTitle}</h2>
        <p className="mt-2 text-lg text-muted-foreground">{t.contact.sentText(state.email)}</p>
        <button
          type="button"
          onClick={() => setState({ step: "write" })}
          className="press btn-quiet mt-6 rounded-lg px-5 py-2.5 font-semibold"
        >
          {t.contact.again}
        </button>
      </div>
    );
  }

  const sending = state.step === "sending";
  return (
    <form
      id="contact-form"
      onSubmit={submit}
      className="space-y-6 rounded-xl border border-border bg-surface p-5 shadow-soft @xl:p-8"
    >
      <fieldset>
        <legend className="font-semibold">{t.contact.topic}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {t.contact.topics.map((option) => (
            <label
              key={option}
              className="press cursor-pointer rounded-md border border-border-strong px-4 py-2 text-[15px] font-medium hover:border-post has-checked:border-post has-checked:bg-post has-checked:text-post-foreground has-focus-visible:outline-[2.5px] has-focus-visible:outline-offset-3 has-focus-visible:outline-post"
            >
              <input type="radio" name="topic" value={option} defaultChecked={option === topic} className="sr-only" />
              {option}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-6 @xl:grid-cols-2">
        <Field label={t.contact.name}>
          <input name="name" required maxLength={CONTACT_LIMITS.name} autoComplete="name" className={inputClass} />
        </Field>
        <Field label={t.contact.email}>
          <input name="email" type="email" required maxLength={CONTACT_LIMITS.email} autoComplete="email" className={inputClass} />
        </Field>
      </div>
      <Field label={t.contact.message}>
        <textarea
          name="message"
          required
          rows={6}
          maxLength={CONTACT_LIMITS.message - LONGEST_TOPIC}
          placeholder={t.contact.placeholder}
          className={cn(inputClass, "field-sizing-content min-h-40 resize-y")}
        />
      </Field>
      {/* Honeypot: hidden from people and autofill, so only bots fill it in. */}
      <input name="contact_ref" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      {state.step === "failed" ? (
        <div role="alert" className="pop rounded-lg border border-danger/50 bg-danger/8 px-4 py-3">
          <p className="font-semibold text-danger">{t.contact.failed}</p>
          {state.reason ? <p className="mt-0.5 text-[15px]">{state.reason}</p> : null}
        </div>
      ) : null}

      <button
        type="submit"
        aria-disabled={sending}
        className="press inline-flex items-center gap-2.5 rounded-lg bg-post px-7 py-3.5 text-lg font-semibold text-post-foreground hover:brightness-110 @max-xl:w-full @max-xl:justify-center"
      >
        {sending ? <Loader2 className="size-5 animate-spin" /> : <Send className="size-5 rtl:-scale-x-100" />}
        {sending ? t.contact.sending : t.contact.send}
      </button>
    </form>
  );
}

const inputClass =
  "w-full rounded-md border border-border-strong bg-background px-4 py-3 text-base transition-[border-color,box-shadow] placeholder:text-muted-foreground focus:border-post focus:shadow-[0_0_0_4px_color-mix(in_oklab,var(--post)_20%,transparent)] focus:outline-none";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block font-semibold">{label}</span>
      {children}
    </label>
  );
}

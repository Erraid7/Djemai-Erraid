import { Method } from "@/components/client/Method";
import { steps } from "@/lib/seed/services";

/** A project from first message to support, told as a series of requests. */
export function HowIWork() {
  return (
    <ol>
      {steps.map((step, i) => (
        <li key={step.address} className="reveal relative grid gap-x-8 gap-y-1 py-5 ps-14 @3xl:grid-cols-[1fr_auto]">
          {/* The line to the next step fills as you scroll past it. */}
          {i < steps.length - 1 ? (
            <span aria-hidden className="absolute start-[0.9375rem] top-6 -bottom-6 w-0.5 bg-border">
              <span className="trace block h-full bg-primary" />
            </span>
          ) : null}
          <span
            aria-hidden
            className="step-on mono absolute start-0 top-5 grid size-8 place-items-center rounded-full border-2 border-primary bg-background text-[13px] font-semibold"
          >
            {i + 1}
          </span>
          <div className="min-w-0">
            <h3 className="text-xl font-semibold">{step.title}</h3>
            <p className="mt-1 max-w-xl text-lg leading-relaxed text-muted-foreground">{step.text}</p>
          </div>
          <p dir="ltr" className="mono text-[13px] leading-relaxed @3xl:pt-1 @3xl:text-end">
            <Method name={step.method} /> {step.address}
            <span className="block text-muted-foreground">{step.answer}</span>
          </p>
        </li>
      ))}
    </ol>
  );
}

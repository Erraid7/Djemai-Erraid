import { Plus } from "lucide-react";
import { faq } from "@/lib/seed/services";

/** Opens and closes without JavaScript. */
export function Questions() {
  return (
    <div className="divide-y divide-border border-y border-border">
      {faq.map(({ question, answer }) => (
        <details key={question} className="faq group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4.5 transition-colors hover:text-primary [&::-webkit-details-marker]:hidden">
            <h3 className="text-xl font-semibold">{question}</h3>
            <Plus aria-hidden className="size-5 shrink-0 text-primary transition-transform duration-300 ease-out-expo group-open:rotate-45" />
          </summary>
          <p className="max-w-2xl pb-6 text-lg leading-relaxed text-muted-foreground">{answer}</p>
        </details>
      ))}
    </div>
  );
}

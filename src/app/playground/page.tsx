import { Hammer } from "@/components/client/Hammer";
import { Playground } from "@/components/client/Playground";
import { TourAssistant } from "@/components/client/TourAssistant";
import { Page, PageHeader } from "@/components/site/PageTransition";
import { t } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "/playground",
  t.nav.playground,
  "Three small demos by DJEMAI Mohamed Erraid, with a real API behind every click: a pharmacy list with permissions, a rate limit you can hit, and a trip assistant that never invents one.",
);

export default function PlaygroundPage() {
  return (
    <Page>
      <PageHeader title={t.playground.title} text={t.playground.text} />
      <p className="mt-6 max-w-3xl border-s-2 border-post ps-4 leading-relaxed">{t.playground.tryThis}</p>
      <div className="mt-8">
        <Playground />
      </div>
      <section id="hammer" className="mt-20">
        <h2 className="text-3xl font-bold @2xl:text-4xl">{t.hammer.title}</h2>
        <p className="mt-3 mb-6 max-w-3xl text-lg leading-relaxed text-muted-foreground">{t.hammer.text}</p>
        <Hammer />
      </section>
      <section id="assistant" className="mt-20">
        <h2 className="text-3xl font-bold @2xl:text-4xl">{t.assistant.title}</h2>
        <p className="mt-3 mb-6 max-w-3xl text-lg leading-relaxed text-muted-foreground">{t.assistant.text}</p>
        <TourAssistant />
      </section>
    </Page>
  );
}

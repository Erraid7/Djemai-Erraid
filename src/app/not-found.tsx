import Link from "next/link";
import { Page } from "@/components/site/PageTransition";
import { t } from "@/lib/i18n";

export default function NotFound() {
  return (
    <Page className="py-24 text-center @xl:py-32">
      <p aria-hidden className="font-display text-[clamp(7rem,24cqi,15rem)] leading-none font-bold tracking-tighter text-primary">
        404
      </p>
      <h1 className="mt-4 text-4xl font-bold @xl:text-5xl">{t.notFound.title}</h1>
      <p className="mt-3 text-lg text-muted-foreground">{t.notFound.text}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="press btn-primary rounded-lg px-6 py-3 font-semibold">
          {t.notFound.home}
        </Link>
        <Link href="/projects" className="press btn-quiet rounded-lg px-6 py-3 font-semibold">
          {t.notFound.projects}
        </Link>
      </div>
    </Page>
  );
}

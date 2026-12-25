"use client";

import { useEffect } from "react";
import Link from "next/link";
import { t } from "@/lib/i18n";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="content" className="wrap py-24 text-center @xl:py-32">
      <h1 className="text-4xl font-bold @xl:text-5xl">{t.error.title}</h1>
      <p className="mt-3 text-lg text-muted-foreground">{t.error.text}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="press btn-primary rounded-lg px-6 py-3 font-semibold">
          {t.error.retry}
        </button>
        <Link href="/" className="press btn-quiet rounded-lg px-6 py-3 font-semibold">
          {t.notFound.home}
        </Link>
      </div>
    </main>
  );
}

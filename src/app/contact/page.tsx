import { Suspense } from "react";
import Link from "next/link";
import { ContactDetails } from "@/components/site/ContactDetails";
import { ContactForm, ContactFormFromLink } from "@/components/site/ContactForm";
import { Page, PageHeader } from "@/components/site/PageTransition";
import { t } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "/contact",
  t.nav.contact,
  "Tell DJEMAI Mohamed Erraid about your project. A few sentences are enough.",
);

export default function ContactPage() {
  return (
    <Page>
      <PageHeader title={t.contact.title} text={t.contact.text} />
      <div className="mt-10 grid items-start gap-x-14 gap-y-12 @4xl:grid-cols-[1fr_20rem]">
        <Suspense fallback={<ContactForm />}>
          <ContactFormFromLink />
        </Suspense>
        <aside>
          <h2 className="text-2xl font-semibold">{t.contact.direct}</h2>
          <ContactDetails className="mt-4" />
          <p className="mt-8 text-muted-foreground">
            {t.contact.before}{" "}
            <Link href="/services#questions" className="font-semibold text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary">
              {t.contact.questions}
            </Link>
          </p>
        </aside>
      </div>
    </Page>
  );
}

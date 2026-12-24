import type { Metadata } from "next";
import { PortfolioClient } from "@/components/client/PortfolioClient";
import { homeEnvelope } from "@/lib/seed/home";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: SITE_URL } };

export default function Page() {
  return <PortfolioClient initialResponse={homeEnvelope} />;
}

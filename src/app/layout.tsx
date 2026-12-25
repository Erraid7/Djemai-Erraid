import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ClientProvider } from "@/components/client/ClientProvider";
import { Workspace } from "@/components/client/Workspace";
import { LoadingScreen } from "@/components/site/LoadingScreen";
import { locale } from "@/lib/i18n";
import { WATCH_PHOTOS } from "@/lib/loading";
import { profile } from "@/lib/seed/profile";
import { projects } from "@/lib/seed/projects";
import { PAGES, pageForRequest } from "@/lib/routes";
import { PANEL_KEY, SITE_URL, THEME_KEY } from "@/lib/site";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const NAME = "DJEMAI Mohamed Erraid";
const DESCRIPTION =
  "Freelance full-stack developer in Algiers. DJEMAI Mohamed Erraid designs, builds and deploys complete web applications: see HamsyNet, PharmaFlow, Khatma and more.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${NAME} — Full-Stack Developer`,
    template: `%s — ${NAME}`,
  },
  description: DESCRIPTION,
  keywords: [
    "DJEMAI Mohamed Erraid",
    "Erraid",
    "full-stack developer",
    "freelance full-stack web developer",
    "freelance web developer Algeria",
    "ESI Algiers",
    "software engineer portfolio",
    "Next.js developer Algeria",
  ],
  authors: [{ name: NAME, url: SITE_URL }],
  creator: NAME,
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: `${NAME} — Portfolio`,
    title: `${NAME} — Full-Stack Developer`,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: `${NAME} — Full-Stack Developer`,
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f9f7f4" },
    { media: "(prefers-color-scheme: dark)", color: "#101312" },
  ],
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "DJEMAI Mohamed Erraid",
  jobTitle: "Full-Stack Developer",
  url: SITE_URL,
  image: `${SITE_URL}${profile.avatarUrl}`,
  sameAs: [
    "https://github.com/Erraid7",
    "https://www.linkedin.com/in/djemai-mohamed-erraid-3835862b8/",
  ],
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "École Nationale Supérieure d'Informatique (ESI), Algiers",
  },
};

/** Old "#GET:/api/projects/2" links and where they live now. */
const OLD_LINKS = Object.fromEntries(
  [
    ...PAGES.map((p) => p.request),
    ...projects.map((p) => ({ method: "GET", url: `/api/projects/${p.id}` }) as const),
  ].map((request) => [`#${request.method}:${request.url}`, pageForRequest(request)]),
);

/**
 * Runs before first paint, so the wrong theme, a panel left open, or the home
 * page on the way to an old link never flash by. "js" and "loading" let the
 * covers over the page and its photos show: without JavaScript, they never do.
 */
const PRE_PAINT = `document.documentElement.classList.add("js","loading");
${WATCH_PHOTOS}
try{var s=localStorage.getItem("${THEME_KEY}");if(s?s==="dark":matchMedia("(prefers-color-scheme: dark)").matches)document.documentElement.classList.add("dark");if(localStorage.getItem("${PANEL_KEY}")==="open")document.documentElement.classList.add("panel-open")}catch(e){}
if(location.pathname==="/"&&location.hash){var p=${JSON.stringify(OLD_LINKS)}[location.hash];if(p&&p!=="/")location.replace(p)}`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // The font variables have to sit on <html>: Tailwind's theme resolves
    // --font-* at :root, where variables set on <body> don't exist.
    // suppressHydrationWarning: PRE_PAINT adds classes before React loads.
    <html
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      lang={locale.lang}
      dir={locale.dir}
      className={`${bricolage.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: PRE_PAINT }} />
        <LoadingScreen />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <ClientProvider>
          <Workspace>{children}</Workspace>
        </ClientProvider>
      </body>
    </html>
  );
}

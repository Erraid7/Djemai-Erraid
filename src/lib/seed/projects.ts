import type { Project } from "@/lib/types";

/**
 * The facts about each project; its story is in `caseStudies.ts`.
 *
 * Every stack, number and claim was checked against the project's own
 * repository in 2026. If a repository changes, check again before editing: the
 * Skills page derives its evidence from these `stack` arrays.
 *
 * Projects appear everywhere in this order, the biggest first.
 */
// Screenshots under /screenshots/ are copies with names, emails and birth
// dates blurred. Never point those entries back at the originals.
export const projects: Project[] = [
  // Internship work for a client of Alias Agency. The client and product
  // names are deliberately omitted everywhere on this site — no links, no
  // screenshots. Metrics come from the project's final evaluation report.
  {
    id: 8,
    slug: "ai-tour-assistant",
    name: "AI Tour-Recommendation Assistant",
    shortName: "AI Tour Assistant",
    role: "AI/Backend Engineering Intern at Alias Agency, team of two",
    status: { kind: "internship", label: "Internship · client work" },
    tagline: "Describe a trip in your own words, get real tours you can book.",
    tint: "#c2703d",
    summary:
      "A chat assistant that turns a wish written in French, English, Arabic or Darija into real tours people can book, for a client's tourism platform.",
    metrics: [
      { value: "20% → 46%", label: "precision@3 on vague requests", plain: "of the top suggestions fit, even when the request was vague" },
      { value: "92%", label: "intent accuracy on follow-up turns", plain: "of follow-up questions understood correctly" },
      { value: "1,400+", label: "automated tests" },
    ],
    stack: [
      "Python",
      "Django",
      "Django REST Framework",
      "PostgreSQL",
      "pgvector",
      "Redis",
      "React",
      "Ollama",
      "Semantic search",
      "Docker",
    ],
    media: [],
    links: {
      live: { available: false, reason: "Client work, so there's no public demo." },
      github: { available: false, reason: "The code belongs to the client." },
      demoVideo: {
        available: false,
        reason: "The client doesn't allow recordings.",
      },
    },
  },
  // A confidential client: its name may be published, but no link, repository
  // or screenshot of it.
  {
    id: 7,
    slug: "hamsynet",
    name: "HamsyNet",
    role: "Sole Full-Stack Developer, confidential client",
    status: { kind: "hosted-private", label: "Hosted · confidential" },
    tagline: "Members, roles and files for a private organisation, fully in Arabic.",
    tint: "#5b6b7a",
    summary:
      "A management system for a private organisation, entirely in Arabic: its members, its hierarchy, its permissions and its files in one place.",
    metrics: [
      { value: "240+", label: "tests against real services", plain: "automated tests, run on real services" },
      { value: "26", label: "data models" },
      { value: "7", label: "background job queues" },
    ],
    stack: ["Next.js", "TypeScript", "Fastify", "Prisma", "PostgreSQL", "Redis", "BullMQ", "JWT", "Zod", "Cloudflare R2", "Docker", "Vitest"],
    media: [],
    links: {
      live: { available: false, reason: "The client keeps this one private." },
      github: { available: false, reason: "The code belongs to the client." },
      demoVideo: { available: false, reason: "The client doesn't allow recordings." },
    },
  },
  {
    id: 2,
    slug: "khatma",
    name: "Khatma",
    role: "Solo Full-Stack Developer",
    status: { kind: "live", label: "V1 live · redesign underway" },
    tagline: "A steady, trackable plan for memorizing the Quran.",
    tint: "#11807a",
    summary:
      "A Quran memorization platform I'm building alone. The first version is live, for students who manage their own plan, and I'm now redesigning it from the ground up.",
    metrics: [
      { value: "500+", label: "V1 backend tests" },
      { value: "22", label: "data models" },
    ],
    stack: ["Next.js", "TypeScript", "Fastify", "Prisma", "PostgreSQL", "TanStack Query", "Zod", "PWA", "Docker", "Vitest"],
    media: [
      { type: "image", src: "https://res.cloudinary.com/umxjpowx/image/upload/v1785167264/Capture_d_%C3%A9cran_2026-07-27_164351_izzuyq.png", alt: "Khatma home" },
      { type: "image", src: "https://res.cloudinary.com/umxjpowx/image/upload/v1785167248/Capture_d_%C3%A9cran_2026-07-27_164431_d0ymgv.png", alt: "Khatma student dashboard" },
      { type: "image", src: "https://res.cloudinary.com/umxjpowx/image/upload/v1785167228/Capture_d_%C3%A9cran_2026-07-27_164447_gnfif0.png", alt: "Khatma hifz map" },
    ],
    links: {
      live: {
        available: true,
        label: "Live V1",
        url: "https://khatma-frontend-self.vercel.app/",
      },
      github: {
        available: false,
        reason: "The code is private.",
      },
      demoVideo: { available: false, reason: "No recording yet." },
    },
  },
  {
    id: 3,
    slug: "pharmaflow",
    name: "PharmaFlow",
    role: "Sole developer, freelance",
    status: { kind: "live", label: "Live in production" },
    tagline: "Every product the pharmacy is missing, on one shared list.",
    tint: "#0e9fb5",
    cover: 1,
    summary:
      "Pharmacy staff flag missing products from their phones, and the manager orders from one shared list. Live in production.",
    stack: ["Next.js", "TypeScript", "Express.js", "MongoDB", "Mongoose", "JWT", "TanStack Query", "Zod", "Tailwind CSS"],
    media: [
      { type: "image", src: "https://res.cloudinary.com/umxjpowx/image/upload/v1785189087/capture_d_%C3%A9cran_2026-07-27_164448_yqkzog.png", alt: "PharmaFlow login" },
      { type: "image", src: "/screenshots/pharmaflow-needed.webp", alt: "PharmaFlow needed products" },
      { type: "image", src: "/screenshots/pharmaflow-ordered.webp", alt: "PharmaFlow ordered products" },
      { type: "image", src: "/screenshots/pharmaflow-mobile.webp", alt: "PharmaFlow mobile view" },
    ],
    links: {
      live: { available: true, url: "https://pharmacy-product-platform.vercel.app" },
      github: { available: true, url: "https://github.com/Erraid7/pharmacy-product-platform" },
      demoVideo: { available: false, reason: "No recording: the live site shows it better." },
    },
  },
  {
    id: 1,
    slug: "esi-flow",
    name: "ESI Flow",
    role: "Team lead, 5 people",
    status: { kind: "live", label: "Live" },
    tagline: "Report something broken at school, then follow it until it's fixed.",
    tint: "#2459c4",
    cover: 3,
    summary:
      "A maintenance platform for my school: people report a problem, admins assign it, technicians fix it, and everyone can follow it.",
    stack: ["Next.js", "JavaScript", "Express.js", "Sequelize", "PostgreSQL", "JWT", "Tailwind CSS", "Cloudinary"],
    media: [
      { type: "image", src: "https://res.cloudinary.com/umxjpowx/image/upload/v1785167285/Capture_d_%C3%A9cran_2026-07-27_163903_hyeabf.png", alt: "ESI Flow Responsive WebApp" },
      { type: "image", src: "https://res.cloudinary.com/umxjpowx/image/upload/v1785167265/Capture_d_%C3%A9cran_2026-07-27_164013_wubf58.png", alt: "ESI Flow login" },
      { type: "image", src: "https://res.cloudinary.com/umxjpowx/image/upload/v1785167254/Capture_d_%C3%A9cran_2026-07-27_163945_i18lxg.png", alt: "ESI Flow home" },
      { type: "image", src: "https://res.cloudinary.com/umxjpowx/image/upload/v1785167243/Capture_d_%C3%A9cran_2026-07-27_164124_wd7ki9.png", alt: "ESI Flow admin panel" },
      { type: "image", src: "https://res.cloudinary.com/umxjpowx/image/upload/v1785167240/Capture_d_%C3%A9cran_2026-07-27_164215_gevbgq.png", alt: "ESI Flow tasks management" },
      { type: "image", src: "/screenshots/esi-flow-requests.webp", alt: "ESI Flow requests management" },
    ],
    links: {
      live: { available: true, url: "https://esi-flow.vercel.app" },
      github: { available: true, url: "https://github.com/Erraid7/esi_flow_front" },
      demoVideo: { available: true, url: "https://drive.google.com/file/u/0/d/1tgZCjCQEHpD4X_ky7EZoUFjWV6vSUqin/view" },
    },
  },
  {
    id: 4,
    slug: "refactoring-swarm",
    name: "Refactoring Swarm",
    role: "Agents and orchestration, team of five",
    status: { kind: "completed", label: "Completed · open source" },
    tagline: "Three AI agents that review, fix and check code in a loop.",
    tint: "#7a4be0",
    summary:
      "Three AI agents that work in a loop on Python code: one plans, one fixes, one checks the result with real tools.",
    stack: ["Python", "LLM APIs", "Multi-agent systems"],
    metrics: [
      { value: "1.94 → 10", label: "Pylint score in two runs", plain: "code quality score out of 10, in two runs" },
      { value: "3", label: "AI agents, one job each" },
      { value: "10", label: "tries at most before it stops" },
    ],
    media: [],
    links: {
      live: { available: false, reason: "It runs in a terminal, so there's nothing to host." },
      github: { available: true, url: "https://github.com/Erraid7/Refactoring-Swarm-Equipe-24" },
      demoVideo: { available: false, reason: "No recording yet." },
    },
  },
  {
    id: 5,
    slug: "cse-website",
    name: "CSE Club Website",
    role: "Contributor",
    status: { kind: "live", label: "Live" },
    tagline: "The public home of a 1,000+ member student tech club.",
    tint: "#2a8fb8",
    summary:
      "The public website of my school's tech club, with responsive components and a sponsor band that reacts to your scrolling.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS"],
    media: [
      { type: "image", src: "https://res.cloudinary.com/umxjpowx/image/upload/v1785193429/Capture_d_%C3%A9cran_2026-07-27_235001_avdi6y.png", alt: "CSE Club Website" },
      { type: "image", src: "https://res.cloudinary.com/umxjpowx/image/upload/v1785193459/Capture_d_%C3%A9cran_2026-07-27_235217_pweay1.png", alt: "CSE Club About" },
      { type: "image", src: "https://res.cloudinary.com/umxjpowx/image/upload/v1785193436/Capture_d_%C3%A9cran_2026-07-27_235050_jkazwo.png", alt: "CSE Club TrustedBy" },
      { type: "image", src: "https://res.cloudinary.com/umxjpowx/image/upload/v1785193452/Capture_d_%C3%A9cran_2026-07-27_235134_keuusl.png", alt: "CSE Club Events" },
      { type: "image", src: "https://res.cloudinary.com/umxjpowx/image/upload/v1785193469/Capture_d_%C3%A9cran_2026-07-27_235418_wcdvbp.png", alt: "CSE Club Community" },
    ],
    links: {
      live: { available: true, url: "https://cse.club/" },
      github: { available: false, reason: "The code belongs to the club." },
      demoVideo: { available: false, reason: "No walkthrough video recorded yet." },
    },
  },
  {
    id: 6,
    slug: "esi-run",
    name: "ESI Run",
    role: "Developer",
    status: { kind: "completed", label: "Completed · desktop app" },
    tagline: "Passes, users and complaints for a transport network, in one app.",
    tint: "#3b82c4",
    cover: 4,
    summary:
      "A desktop app to manage a transport network: its users, its passes and its complaints.",
    stack: ["Java", "JavaFX", "Maven"],
    media: [
      { type: "image", src: "/screenshots/esi-run-dashboard.webp", alt: "ESI Run dashboard" },
      { type: "image", src: "/screenshots/esi-run-users.webp", alt: "ESI Run user management" },
      { type: "image", src: "/screenshots/esi-run-new-user.webp", alt: "ESI Run new user" },
      { type: "image", src: "/screenshots/esi-run-passes.webp", alt: "ESI Run transport passes" },
      { type: "image", src: "/screenshots/esi-run-pass-details.webp", alt: "ESI Run pass details" },
      { type: "image", src: "/screenshots/esi-run-new-pass.webp", alt: "ESI Run new pass" },
      { type: "image", src: "/screenshots/esi-run-complaints.webp", alt: "ESI Run complaints" },
      { type: "image", src: "https://res.cloudinary.com/umxjpowx/image/upload/v1785191796/Capture_d_%C3%A9cran_2026-07-27_233559_yktook.png", alt: "ESI Run new complaint" },
    ],
    links: {
      live: { available: false, reason: "Desktop application, there's no hosted version." },
      github: { available: true, url: "https://github.com/Erraid7/javaFX_project" },
      demoVideo: { available: false, reason: "No recording yet." },
    },
  },
];

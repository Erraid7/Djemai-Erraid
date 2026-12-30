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
  // A confidential client: the name may be published, but never who the client
  // is. Every name, number and title in these screenshots is made up, and there
  // is no link. Never add one taken from the real platform.
  {
    id: 7,
    slug: "hamsynet",
    name: "HamsyNet",
    role: "Sole developer, from design to production, for a confidential client",
    status: { kind: "hosted-private", label: "In production · confidential" },
    tagline: "The membership and governance platform of a national organisation.",
    tint: "#2f7d62",
    summary:
      "I designed, built and deployed this Arabic platform alone. It manages members, an organisational hierarchy, permissions and internal documents, and it now runs in production on the client's own server.",
    metrics: [
      { value: "250+", label: "integration tests on real services" },
      { value: "8", label: "services in production" },
      { value: "6,400+", label: "member records migrated" },
      { value: "7", label: "background job queues" },
    ],
    stack: ["Next.js", "TypeScript", "Fastify", "Prisma", "PostgreSQL", "Redis", "BullMQ", "JWT", "Zod", "Docker", "Caddy", "Linux VPS", "Garage (S3)", "Vitest"],
    media: [
      { type: "image", src: "/screenshots/hamsynet-dashboard.webp", alt: "HamsyNet dashboard" },
      { type: "image", src: "/screenshots/hamsynet-org-chart.webp", alt: "HamsyNet organisation chart" },
      { type: "image", src: "/screenshots/hamsynet-members.webp", alt: "HamsyNet member directory" },
      { type: "image", src: "/screenshots/hamsynet-card.webp", alt: "HamsyNet membership card" },
    ],
    mediaNote: "Every name and number in these pictures is made up, to protect the client.",
    links: {
      live: { available: false, reason: "The client keeps this one private." },
      github: { available: false, reason: "The code belongs to the client." },
      demoVideo: { available: false, reason: "The client doesn't allow recordings." },
    },
  },
  // Internship work for a client of Alias Agency. The client and product
  // names are deliberately omitted everywhere on this site. The numbers come
  // from the internship's final report.
  {
    id: 8,
    slug: "ai-tour-assistant",
    name: "AI Tour-Recommendation Assistant",
    shortName: "AI Tour Assistant",
    role: "AI/Backend Engineering Intern at Alias Agency, team of two",
    status: { kind: "internship", label: "Internship · client work" },
    tagline: "Describe a trip in your own words and get tours you can actually book.",
    tint: "#1f9d6b",
    summary:
      "A multilingual chat assistant for a client's tourism platform, co-built during my internship at Alias Agency. It understands French, English, Arabic and basic Darija, and recommends only tours that exist.",
    metrics: [
      { value: "2 of 7", label: "pipeline steps that use the model", plain: "steps use AI. The other five are plain code, so they can be tested" },
      { value: "1.8 s", label: "to the first tour cards, on a GPU", plain: "until the first bookable tours appear, on a GPU" },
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
      "RAG",
      "Docker",
    ],
    media: [],
    art: { src: "/screenshots/ai-assistant-art.webp", alt: "Illustration: someone asks for a calm trip by the sea, and the assistant answers with three checked tours" },
    mediaNote: "An illustration with made-up tours. The real assistant belongs to the client.",
    links: {
      live: { available: false, reason: "Client work, so there's no public demo." },
      github: { available: false, reason: "The code belongs to the client." },
      demoVideo: {
        available: false,
        reason: "The client doesn't allow recordings.",
      },
    },
  },
  {
    id: 2,
    slug: "khatma",
    name: "Khatma",
    role: "Solo Full-Stack Developer",
    status: { kind: "live", label: "V1 live · new version ready, launching soon" },
    tagline: "A daily plan for memorizing the Quran, and for never losing what you've learned.",
    tint: "#11807a",
    summary:
      "A free Arabic platform I designed and built alone. It plans each day's new pages, schedules the revision and maps all 604 pages of the Quran, for students on their own or with a verified teacher.",
    metrics: [
      { value: "1,300+", label: "backend tests" },
      { value: "604", label: "pages tracked one by one" },
      { value: "5", label: "kinds of users, each with their own space" },
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Fastify", "Prisma", "PostgreSQL", "TanStack Query", "Zod", "PWA", "Cloudflare R2", "Docker", "Vitest"],
    media: [
      { type: "image", src: "/screenshots/khatma-landing.webp", alt: "Khatma home" },
      { type: "image", src: "/screenshots/khatma-student-home.webp", alt: "Student: dashboard, with the memorized pages on an open Quran" },
      { type: "image", src: "/screenshots/khatma-student-today.webp", alt: "Student: the work of the day" },
      { type: "image", src: "/screenshots/khatma-student-map.webp", alt: "Student: memorization map of all 604 pages" },
      { type: "image", src: "/screenshots/khatma-teacher-home.webp", alt: "Teacher: dashboard, with who has logged today" },
      { type: "image", src: "/screenshots/khatma-teacher-students.webp", alt: "Teacher: students, the ones who need help first" },
      { type: "image", src: "/screenshots/khatma-teacher-student.webp", alt: "Teacher: one student, before their next lesson" },
      { type: "image", src: "/screenshots/khatma-supervisor-list.webp", alt: "Supervisor: teacher applications waiting for a review" },
      { type: "image", src: "/screenshots/khatma-supervisor-review.webp", alt: "Supervisor: checking a teacher's ijaza and recitation" },
      { type: "image", src: "/screenshots/khatma-admin-home.webp", alt: "Administrator: the platform at a glance" },
      { type: "image", src: "/screenshots/khatma-admin-accounts.webp", alt: "Administrator: accounts of teachers and staff" },
      { type: "image", src: "/screenshots/khatma-guardian-home.webp", alt: "Guardian: how each child is doing" },
    ],
    mediaNote: "The new version, with made-up people and numbers. The live link still opens the first version.",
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
    id: 9,
    slug: "wasl",
    name: "Wasl",
    role: "Sole developer, university project",
    status: { kind: "completed", label: "Completed · university project" },
    tagline: "One place for a country's research projects, from first idea to final decision.",
    tint: "#17806d",
    summary:
      "A platform in three languages where researchers declare their cooperation projects, institutions verify accounts, and the ministry follows results nationwide. Built alone for my web development module at ESI, on a PHP framework I wrote myself.",
    metrics: [
      { value: "154", label: "tests, all passing" },
      { value: "42", label: "database tables" },
      { value: "3", label: "languages, including Arabic" },
    ],
    stack: ["PHP", "MySQL", "JavaScript", "jQuery", "Tailwind CSS", "Leaflet", "Chart.js"],
    media: [
      { type: "image", src: "/screenshots/wasl-home.webp", alt: "Wasl home" },
      { type: "image", src: "/screenshots/wasl-map.webp", alt: "Wasl cooperation map" },
      { type: "image", src: "/screenshots/wasl-dashboard.webp", alt: "Wasl ministry dashboard" },
      { type: "image", src: "/screenshots/wasl-arabic.webp", alt: "Wasl home in Arabic" },
    ],
    mediaNote: "A university project, shown with demonstration data.",
    links: {
      live: { available: false, reason: "It runs locally, with demonstration data." },
      github: { available: true, url: "https://github.com/Erraid7/wasl" },
      demoVideo: { available: false, reason: "No recording yet." },
    },
  },
  {
    id: 3,
    slug: "pharmaflow",
    name: "PharmaFlow",
    role: "Sole developer, freelance",
    status: { kind: "live", label: "Live in production" },
    tagline: "A pharmacy's missing products, on one shared list.",
    tint: "#0e9fb5",
    cover: 1,
    summary:
      "A mobile-first ordering platform I built for a pharmacy. Staff report a missing product from their phone, and the manager orders everything from a single list. In production.",
    metrics: [
      { value: "Live", label: "used in production by a pharmacy" },
      { value: "2", label: "roles, each with its own rights" },
    ],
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
    tagline: "From a broken projector to a completed repair, without losing track.",
    tint: "#2459c4",
    cover: 3,
    summary:
      "A maintenance platform for my engineering school, built by a team of five that I led. People report a problem, administrators assign it, technicians resolve it, and everyone can follow its progress.",
    metrics: [
      { value: "5", label: "people in the team I led" },
      { value: "3", label: "dashboards, one per role" },
    ],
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
    tagline: "Three AI agents that review, repair and verify Python code.",
    tint: "#7a4be0",
    summary:
      "An open-source multi-agent system from a team of five. One agent plans, one rewrites, one verifies with real developer tools, and they repeat until the code passes. I wrote the agents and the loop that connects them.",
    stack: ["Python", "LLM APIs", "Multi-agent systems"],
    metrics: [
      { value: "1.94 → 10", label: "Pylint score in two runs", plain: "code quality score out of 10, in two runs" },
      { value: "3", label: "agents, one responsibility each" },
      { value: "10", label: "attempts at most before it stops" },
    ],
    media: [],
    art: { src: "/screenshots/refactoring-swarm-art.webp", alt: "Illustration: the Auditor, the Fixer and the Judge work in a loop, and the Pylint score rises from 1.94 to 10" },
    mediaNote: "An illustration. The code and the scores come from the project's own log.",
    links: {
      live: { available: false, reason: "It runs in a terminal, so there's nothing to host." },
      github: { available: true, url: "https://github.com/Erraid7/Refactoring-Swarm-Equipe-24" },
      demoVideo: { available: false, reason: "No recording yet." },
    },
  },
  {
    id: 5,
    slug: "cse-website",
    name: "CSE & DATAHACK Websites",
    shortName: "CSE & DATAHACK",
    role: "Frontend contributor",
    status: { kind: "live", label: "Live" },
    tagline: "The public face of a student tech club and its flagship datathon.",
    tint: "#2a8fb8",
    summary:
      "Frontend work on two public websites of ESI's science club: the club's main site, and the event site of DATAHACK 2.0.",
    metrics: [
      { value: "2", label: "public websites" },
      { value: "1,000+", label: "members in the club they represent" },
    ],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    media: [
      { type: "image", src: "https://res.cloudinary.com/umxjpowx/image/upload/v1785193429/Capture_d_%C3%A9cran_2026-07-27_235001_avdi6y.png", alt: "CSE Club Website" },
      { type: "image", src: "https://res.cloudinary.com/umxjpowx/image/upload/v1785193459/Capture_d_%C3%A9cran_2026-07-27_235217_pweay1.png", alt: "CSE Club About" },
      { type: "image", src: "https://res.cloudinary.com/umxjpowx/image/upload/v1785193436/Capture_d_%C3%A9cran_2026-07-27_235050_jkazwo.png", alt: "CSE Club TrustedBy" },
      { type: "image", src: "https://res.cloudinary.com/umxjpowx/image/upload/v1785193452/Capture_d_%C3%A9cran_2026-07-27_235134_keuusl.png", alt: "CSE Club Events" },
      { type: "image", src: "https://res.cloudinary.com/umxjpowx/image/upload/v1785193469/Capture_d_%C3%A9cran_2026-07-27_235418_wcdvbp.png", alt: "CSE Club Community" },
      { type: "image", src: "/screenshots/datahack-home.webp", alt: "DATAHACK 2.0 home" },
      { type: "image", src: "/screenshots/datahack-footer.webp", alt: "DATAHACK 2.0 sponsors and footer" },
    ],
    links: {
      live: { available: true, label: "CSE website", url: "https://cse.club/" },
      github: { available: false, reason: "The code belongs to the club." },
      demoVideo: { available: false, reason: "No walkthrough video recorded yet." },
      extra: [{ available: true, label: "DATAHACK 2.0 website", url: "https://datahack-2-0-website.vercel.app" }],
    },
  },
  {
    id: 6,
    slug: "esi-run",
    name: "ESI Run",
    role: "Developer",
    status: { kind: "completed", label: "Completed · desktop app" },
    tagline: "Passes, passengers and complaints of a transport network, in one desktop app.",
    tint: "#3b82c4",
    cover: 4,
    summary:
      "A Java desktop application that manages user accounts, transport passes and complaints, with every record kept safe between sessions.",
    metrics: [{ value: "3", label: "areas in one app: users, passes, complaints" }],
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

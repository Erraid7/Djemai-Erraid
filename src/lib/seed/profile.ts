export const profile = {
  name: "DJEMAI Mohamed Erraid",
  role: "Full-Stack Web Developer",
  photoUrl: "/portrait-840.webp",
  /** Facing the visitor, for the About page. */
  aboutPhotoUrl: "/smile.webp",
  /** The face alone, for small spots. A JPEG, because social cards can't read WebP. */
  avatarUrl: "/avatar.jpg",
  /** The same one, for the corner of every page. */
  avatarSmallUrl: "/avatar-108.webp",
  school: "ESI — École Nationale Supérieure d'Informatique, Algiers",
  speciality: "Software Engineering (SIL)",
  schoolYears: "4th year (2026/2027)",
  location: "Algiers, Algeria",
  seeking: "Open to freelance projects",
  email: "nm_djemai@esi.dz",
  phone: "+213 776 262 511",
  github: "https://github.com/Erraid7",
  linkedin: "https://www.linkedin.com/in/djemai-mohamed-erraid-3835862b8/",
  // The "Download CV" buttons: a PDF in public/, made from docs/cv.tex. To update
  // it, replace the file. Without a path here, the buttons disappear.
  cvUrl: "/djemai-mohamed-erraid-cv.pdf" as string | undefined,
  bio: [
    "I'm a full-stack developer and a fourth-year software engineering student at ESI, Algeria's national school of computer science. I work directly with clients, from the first conversation to the server their product runs on. PharmaFlow serves a real pharmacy, and HamsyNet manages the members and structure of a national organisation. I built both alone.",
    "In summer 2026 I joined Alias Agency as an AI and backend engineering intern. Before that, I presided over CSE, ESI's science club, with 10 departments and more than 1,000 members. Leading people taught me to plan, communicate and deliver on time, and I bring that to every project.",
  ],
  journey: [
    "It started with curiosity about how the things I used every day worked. I built small tools, then complete applications, then systems other people depend on.",
    "ESI gave me the fundamentals: algorithms, databases, systems and software design. CSE is where I learned to build with other people, first by teaching workshops, then by leading the club.",
    "Today I take on freelance projects while finishing my engineering degree. I bring the same standards to each one: a clear scope, tested code, and a deployment that can be updated and restored safely.",
  ],
  interests: ["Systems design", "Backend architecture", "Mentoring", "Hackathons", "Open source"],
};

export const languages = [
  { name: "Arabic", level: "Native" },
  { name: "French", level: "Professional" },
  { name: "English", level: "Professional, my main working language" },
];

/** What I was trusted with in CSE. Every number comes from experience.ts. */
export const leadership = [
  { value: 1000, suffix: "+", label: "members", detail: "as president, 2025\u00a0–\u00a02026" },
  { value: 10, label: "departments", detail: "strategy, budget and coordination" },
  { value: 3, label: "DATAHACK editions", detail: "from helping out to leading the club behind it" },
  { value: 120, label: "participants", detail: "at each of the first two DATAHACK editions" },
  { value: 50, label: "committee members", detail: "coordinated as logistics manager, 2024\u00a0–\u00a02025" },
  { value: 5, label: "workshops taught", detail: "to about 20 students each, 2023\u00a0–\u00a02024" },
];

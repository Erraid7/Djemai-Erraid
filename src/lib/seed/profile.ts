export const profile = {
  name: "DJEMAI Mohamed Erraid",
  role: "Full-Stack Web Developer",
  photoUrl: "/portrait.webp",
  /** The face alone, for small spots. A JPEG, because social cards can't read WebP. */
  avatarUrl: "/avatar.jpg",
  school: "ESI — École Nationale Supérieure d'Informatique, Algiers",
  speciality: "Software Engineering (SIL)",
  schoolYears: "4th year (2026/2027)",
  location: "Algiers, Algeria",
  seeking: "Open to freelance projects",
  email: "nm_djemai@esi.dz",
  phone: "+213 776 262 511",
  github: "https://github.com/Erraid7",
  linkedin: "https://www.linkedin.com/in/djemai-mohamed-erraid-3835862b8/",
  // Turns on the "Download CV" buttons. Put the PDF in public/ and set this to
  // its path, e.g. "/djemai-mohamed-erraid-cv.pdf".
  cvUrl: undefined as string | undefined,
  bio: [
    "I'm a freelance full-stack web developer and a 4th-year Software Engineering (SIL) student at ESI Algiers. PharmaFlow, which I built alone, runs in production for a real pharmacy. ESI Flow is live too, built by a team of five that I led, and Khatma is a Quran memorization platform I'm building solo.",
    "In summer 2026 I was an AI/Backend engineering intern at Alias Agency. Before that, I was president of CSE (Club Scientifique de l'ESI), a student tech club with 10 departments and over 1,000 members. I also helped organize the DATAHACK hackathons, and mentored at HACKIN and DevSprint.",
  ],
  journey: [
    "It started with curiosity about how the things I used every day worked. That turned into building small tools, then real applications, then systems other people depend on.",
    "ESI gave me the fundamentals, and CSE is where I learned to build with other people. That taught me as much about shipping software as any project did.",
    "Right now I take on freelance projects while finishing my engineering degree. I bring the same habits to each one: I own the whole thing, I test it properly, and I build it to keep working after the demo.",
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
  { value: 120, label: "participants", detail: "at DATAHACK 2, the largest edition at the time" },
  { value: 50, label: "committee members", detail: "coordinated as logistics manager, 2024\u00a0–\u00a02025" },
  { value: 5, label: "workshops taught", detail: "to about 20 students each, 2023\u00a0–\u00a02024" },
];

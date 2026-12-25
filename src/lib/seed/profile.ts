export const profile = {
  name: "DJEMAI Mohamed Erraid",
  role: "Full-Stack Web Developer",
  // MOCK: placeholder. Replace with the real Cloudinary URL once photos are
  // uploaded -- the frontend only ever needs a plain URL string here, so no
  // other code changes when this is swapped.
  photoUrl: "https://res.cloudinary.com/umxjpowx/image/upload/v1785082721/AAFuWkQu2jM_1724670310462_jnsj7m.jpg",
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

/** Each year in CSE, and the people who counted on me. The details are in experience.ts. */
export const leadership = [
  {
    years: "2023 – 2024",
    role: "Workshop instructor",
    people: 20,
    value: "~20",
    label: "students in each workshop",
    text: "I prepared and taught 5 workshops, from C to GitHub.",
  },
  {
    years: "2024 – 2025",
    role: "Logistics manager",
    people: 50,
    value: "50",
    label: "committee members",
    text: "Together we ran DATAHACK 2 for 120 participants.",
  },
  {
    years: "2025 – 2026",
    role: "President",
    people: 1000,
    value: "1,000+",
    label: "members, in 10 departments",
    text: "I was in charge of strategy, budget and coordination, and we delivered DATAHACK 3.",
  },
];

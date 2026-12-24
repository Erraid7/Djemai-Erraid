export const profile = {
  name: "DJEMAI Mohamed Erraid",
  role: "Full-Stack Web Developer",
  // MOCK: placeholder. Replace with the real Cloudinary URL once photos are
  // uploaded -- the frontend only ever needs a plain URL string here, so no
  // other code changes when this is swapped.
  photoUrl: "https://res.cloudinary.com/umxjpowx/image/upload/v1785082721/AAFuWkQu2jM_1724670310462_jnsj7m.jpg",
  school: "ESI — École Nationale Supérieure d'Informatique, Algiers",
  speciality: "SIL — Software Engineering",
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
    "Freelance full-stack web developer and 4th-year Software Engineering (SIL) student at ESI Algiers, shipping production systems rather than class exercises — PharmaFlow runs in production for a real pharmacy, ESI Flow is a live multi-role platform I led, and Khatma is a Quran memorization platform I'm building solo.",
    "Most recently an AI/Backend engineering intern at Alias Agency (summer 2026). Before that, I served as president of CSE (Club Scientifique de l'ESI), a 1,000+ member student tech club with 10 departments, organized the DATAHACK hackathon series, and mentored at HACKIN and DevSprint.",
  ],
  journey: [
    "Like a lot of people in this field, it started with curiosity about how the things I used every day actually worked — that curiosity turned into building small tools, then real applications, then systems other people would actually depend on.",
    "ESI and SIL gave me the fundamentals, but CSE is where I learned to build with other people instead of just alone — leading a 1,000+ member club, organizing DATAHACK, and mentoring at hackathons taught me as much about shipping software as any project did on its own.",
    "Right now I take on freelance projects while finishing my engineering degree, and bring the same production mindset to each one: full ownership, careful engineering, and software that keeps working after the demo.",
  ],
  interests: ["Systems design", "Backend architecture", "Mentoring", "Hackathons", "Open source"],
};

export const languages = [
  { name: "Arabic", level: "Native" },
  { name: "French", level: "Professional" },
  { name: "English", level: "Professional — primary working language" },
];

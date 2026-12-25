type ExperienceEntry = {
  role: string;
  org: string;
  period: string;
  bullets: string[];
  /** Headline numbers, each taken from a bullet below. */
  numbers?: { value: string; label: string }[];
};

export const experience: ExperienceEntry[] = [
  {
    role: "Freelance Full-Stack Web Developer",
    org: "Independent",
    period: "2025 – Present",
    bullets: [
      "I design, build and deploy complete systems directly for clients. PharmaFlow is a mobile-first ordering platform used by a pharmacy, and HamsyNet is a confidential platform that manages the members and structure of a national organisation.",
      "I work across the full stack: data model, API and security, background jobs, interface, and the server itself. For HamsyNet, that included putting eight Docker services in production and migrating more than 6,400 member records.",
    ],
  },
  {
    role: "AI/Backend Engineering Intern",
    org: "Alias Agency",
    period: "07/2026 – 09/2026",
    numbers: [{ value: "1,400+", label: "automated tests" }, { value: "7", label: "step pipeline" }],
    bullets: [
      "Co-built, in a team of two interns, a chat assistant for a client's tourism platform. People describe a trip in French, English, Arabic or basic Darija and get real tours they can book. It is covered by more than 1,400 automated tests.",
      "Designed a 7-step pipeline where the self-hosted language model only understands the request and writes the reply. The database selects the tours, and a final check removes any sentence with a price or tour it can't confirm.",
    ],
  },
  {
    role: "President",
    org: "Club Scientifique de l'ESI (CSE)",
    period: "08/2025 – 08/2026",
    numbers: [{ value: "1,000+", label: "members" }, { value: "10", label: "departments" }],
    bullets: [
      "Led an organisation of over 1,000 members across 10 departments: strategy, budget and team coordination.",
      "Delivered DATAHACK 3 (2025/2026) as the year's flagship event.",
      "Drove new project launches, inter-club partnerships, and a structured workshop programme.",
    ],
  },
  {
    role: "Mentor",
    org: "HACKIN 7.0 Hackathon & DevSprint",
    period: "2024 – 2025",
    bullets: ["Coached student teams on full-stack architecture, REST API design, and sprint-based delivery."],
  },
  {
    role: "Logistics Manager, RELEV Department",
    org: "Club Scientifique de l'ESI (CSE)",
    period: "08/2024 – 07/2025",
    numbers: [{ value: "120", label: "participants" }, { value: "50", label: "committee members" }],
    bullets: ["Delivered DATAHACK 2, with 120 participants, by coordinating a committee of 50."],
  },
  {
    role: "Workshop Instructor & Multimedia Member",
    org: "Club Scientifique de l'ESI (CSE)",
    period: "11/2023 – 07/2024",
    numbers: [{ value: "5", label: "workshops" }, { value: "~20", label: "students each" }],
    bullets: [
      "Designed and delivered 5 technical workshops (C, Pascal, HTML/CSS/JS, Back-End, GitHub) to ~20 students per session.",
      "Supported club media and helped organise DATAHACK 1, with 120 participants.",
    ],
  },
];

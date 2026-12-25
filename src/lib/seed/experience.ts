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
      "I build complete systems directly for clients, from the first requirements to deployment. PharmaFlow is a live, mobile-first platform for a pharmacy, and HamsyNet is a confidential Arabic mini-ERP for a private organisation.",
      "I work alone across the full stack: the database, the API and its security, the background jobs, and the interface on top.",
    ],
  },
  {
    role: "AI/Backend Engineering Intern",
    org: "Alias Agency",
    period: "07/2026 – 09/2026",
    numbers: [{ value: "20% → 46%", label: "top suggestions that fit" }, { value: "3", label: "languages" }],
    bullets: [
      "Co-built, in a team of two interns, a chat assistant for a client's tourism platform. People describe a trip in French, English, Arabic or basic Darija and get real tours they can book.",
      "Designed the search behind it, which combines database filters with multilingual semantic re-ranking. It lifted precision@3 on vague requests from 20% to 46%, and every suggestion is checked against the live database before it's shown.",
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
    bullets: ["Delivered DATAHACK 2, the largest edition at the time with 120 participants, by coordinating a committee of 50."],
  },
  {
    role: "Workshop Instructor & Multimedia Member",
    org: "Club Scientifique de l'ESI (CSE)",
    period: "11/2023 – 07/2024",
    numbers: [{ value: "5", label: "workshops" }, { value: "~20", label: "students each" }],
    bullets: [
      "Designed and delivered 5 technical workshops (C, Pascal, HTML/CSS/JS, Back-End, GitHub) to ~20 students per session.",
      "Supported club media and helped organise DATAHACK 1.",
    ],
  },
];

export type Service = {
  id: string;
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
  /** The same thing for people who write code. */
  tech: string;
  exampleProjectId: number;
  exampleLabel: string;
};

/** Written for clients first: plain words, with the technical side in `tech`. */
export const services: Service[] = [
  {
    id: "fullstack",
    title: "Full-stack web applications",
    tagline: "From requirements and design to a product your team uses every day.",
    description:
      "One person responsible for the whole product: what your users see, the system behind it, and the launch. We start from how you work today, and I design the application around it.",
    deliverables: [
      "An interface designed around your way of working",
      "Accounts and roles, so each person sees and does what they should",
      "Screens that work on phones and computers",
      "Your product online, on its own address",
    ],
    tech: "Next.js, TypeScript, Node.js, PostgreSQL or MongoDB",
    exampleProjectId: 2,
    exampleLabel: "See an example: Khatma",
  },
  {
    id: "backend-api",
    title: "Backend systems and APIs",
    tagline: "Data models, permissions, integrations and background jobs, covered by automated tests.",
    description:
      "For products that already have screens, or need a new capability. I can also add a service to an existing platform: the assistant from my internship joined a client's platform without changing any of its code.",
    deliverables: [
      "A data model that can grow with your activity",
      "Permissions that follow how your team is really organised",
      "Emails, exports and other slow work done in the background",
      "Automated tests, so a change doesn't quietly break something else",
    ],
    tech: "Fastify, Express or Django, PostgreSQL, Redis and BullMQ",
    exampleProjectId: 8,
    exampleLabel: "See an example: the AI assistant",
  },
  {
    id: "mobile-first",
    title: "Mobile-first web apps",
    tagline: "Fast on a phone, installable from the browser, with no app store.",
    description:
      "For teams and customers on the move. The application opens from a link and can be added to the home screen, and there is a single product to maintain for phones and computers.",
    deliverables: [
      "Screens designed for a phone first, then for bigger ones",
      "Installation straight from the browser",
      "Checks from the smallest phones up to desktop screens",
      "The system behind it, if you need one",
    ],
    tech: "Next.js, Tailwind CSS, progressive web app",
    exampleProjectId: 3,
    exampleLabel: "See an example: PharmaFlow",
  },
  {
    id: "deployment",
    title: "Deployment and data migration",
    tagline: "Your application on your own server, with your existing data moved across.",
    description:
      "For applications that have to leave a laptop or an old system. I prepare the server, put the application online securely, and move your records with rehearsals before the real day.",
    deliverables: [
      "A secured server, with HTTPS and a firewall",
      "Automatic backups, and a restore that has been tested",
      "Updates with a health check and a way back",
      "Your old data imported and verified, without duplicates",
    ],
    tech: "Docker, Caddy, Linux, PostgreSQL",
    exampleProjectId: 7,
    exampleLabel: "See an example: HamsyNet",
  },
];

export type ProcessStep = {
  method: "GET" | "POST" | "PATCH";
  address: string;
  title: string;
  text: string;
  answer: string;
};

/** How a project goes, told as five requests. The addresses are made up. */
export const steps: ProcessStep[] = [
  {
    method: "POST",
    address: "/your-idea",
    title: "You describe the need",
    text: "A few sentences are enough. I reply with the questions that matter.",
    answer: "202 Received",
  },
  {
    method: "GET",
    address: "/quote",
    title: "You receive a scope and a quote",
    text: "What will be built, a fair price and a realistic timeline, before any work starts.",
    answer: "200 OK",
  },
  {
    method: "PATCH",
    address: "/your-product",
    title: "I build it, and you follow the progress",
    text: "You see working versions along the way, and your feedback shapes the next one.",
    answer: "200 Updated",
  },
  {
    method: "POST",
    address: "/launch",
    title: "It goes live",
    text: "Your product is online, on its own address, ready for its users.",
    answer: "201 Created",
  },
  {
    method: "GET",
    address: "/support",
    title: "Support after launch",
    text: "You have 6 months of free technical support, for questions and for anything that breaks.",
    answer: "200 OK, for 6 months",
  },
];

export const faq: { question: string; answer: string }[] = [
  {
    question: "How much does it cost?",
    answer:
      "It depends on the size of the project and the level of finish you need. Describe your project and I'll send you a clear, fair quote before any work starts.",
  },
  {
    question: "How long does it take?",
    answer:
      "That depends on the scope too. You'll get a realistic timeline with the quote, and you'll see progress along the way.",
  },
  {
    question: "What happens after the launch?",
    answer:
      "You get 6 months of free technical support. If something breaks or you have a question, I'm there. New features are quoted separately, so you always know what you're paying for.",
  },
  {
    question: "Do I need to know anything technical?",
    answer: "No. Describe the problem in your own words, and I'll turn it into something that can be built.",
  },
  {
    question: "I already have an app or a design. Can you work with it?",
    answer:
      "Yes. I can build the system behind screens you already have. The AI assistant from my internship was added to a client's platform without changing any of its code.",
  },
  {
    question: "Which languages can we talk in?",
    answer: "Arabic, French or English, whichever is easiest for you.",
  },
];

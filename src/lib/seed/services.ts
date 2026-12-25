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
    title: "A complete web app",
    tagline: "From your idea to something people use.",
    description:
      "You bring the idea, and I take care of the rest: how it works, what your users see, and everything that runs behind it. Khatma and PharmaFlow were both built this way.",
    deliverables: [
      "A product designed around how you really work",
      "Accounts, so each person sees and does what their role allows",
      "Screens that work on phones and computers",
      "Your product online, on its own address",
    ],
    tech: "Next.js, TypeScript, Node.js, PostgreSQL or MongoDB",
    exampleProjectId: 2,
    exampleLabel: "See it in Khatma",
  },
  {
    id: "backend-api",
    title: "The system behind an app",
    tagline: "The part nobody sees, and everything depends on.",
    description:
      "For when you already have the screens, or someone to design them. I build what makes them work: where the data lives, who can do what, and the slow jobs that run on their own.",
    deliverables: [
      "Your data, organised so it can grow with you",
      "Permissions that follow how your team is really organised",
      "Emails, exports and other slow work done in the background",
      "Automated tests, so a change doesn't quietly break something else",
    ],
    tech: "Fastify or Express, Prisma, PostgreSQL, Redis and BullMQ",
    exampleProjectId: 7,
    exampleLabel: "See it in HamsyNet",
  },
  {
    id: "mobile-first",
    title: "An app made for phones",
    tagline: "Built for the screen people have in their hand.",
    description:
      "For products people use on the move. It opens from a link, and can be installed on the home screen like any other app, without going through an app store.",
    deliverables: [
      "Screens designed for a phone first, then for bigger ones",
      "An app people can install straight from the browser",
      "Checked from the smallest phones up to desktop screens",
      "The system behind it, if you need one",
    ],
    tech: "Next.js, Tailwind CSS, progressive web app",
    exampleProjectId: 3,
    exampleLabel: "See it in PharmaFlow",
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
    title: "You tell me what you need",
    text: "A few sentences are enough. No technical words required.",
    answer: "202 Received",
  },
  {
    method: "GET",
    address: "/quote",
    title: "You get a clear quote",
    text: "A fair price and a realistic timeline, before any work starts.",
    answer: "200 OK",
  },
  {
    method: "PATCH",
    address: "/your-product",
    title: "I build it, and you follow along",
    text: "You see progress along the way, not only at the end.",
    answer: "200 Updated",
  },
  {
    method: "POST",
    address: "/launch",
    title: "It goes live",
    text: "Your product is online, on its own address, ready for real people.",
    answer: "201 Created",
  },
  {
    method: "GET",
    address: "/support",
    title: "I stay around",
    text: "You have 6 months of free technical support. If something breaks or you have a question, I'm there.",
    answer: "200 OK, for 6 months",
  },
];

export const faq: { question: string; answer: string }[] = [
  {
    question: "How much does it cost?",
    answer:
      "It depends on the size of the project and the level of finish you need. Tell me what you have in mind and I'll send you a clear, fair quote before any work starts.",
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

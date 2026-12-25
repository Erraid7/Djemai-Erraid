import type { CaseStudy } from "@/lib/types";

/**
 * The story behind each project, by slug. Kept apart from `projects.ts` so
 * these texts stay on the server: menus and search only need the short facts.
 *
 * Checked in December 2026 against each project's repository where it is
 * public (PharmaFlow, ESI Flow, Refactoring Swarm, ESI Run). HamsyNet, Khatma
 * and the AI assistant only repeat what this site already said about them.
 */
export const caseStudies: Record<string, CaseStudy> = {
  "ai-tour-assistant": {
    demo: "tours",
    problem:
      "A tourism platform wanted its customers to describe a trip in their own words, in French, English, Arabic or basic Darija, and get tours they can book. Language models write well, but they also invent things, and an invented tour is worse than no answer.",
    solution:
      "I built a chat assistant with a fellow intern, as a Django app and a React chat widget. The model reads the request and writes the reply. The tours themselves always come from the platform's own database.",
    map: {
      layers: [
        {
          label: "People",
          parts: [{ id: "traveller", name: "Traveller", text: "Writes in French, English, Arabic or basic Darija, in their own words." }],
        },
        {
          label: "Screen",
          parts: [{ id: "widget", name: "Chat widget", tech: "React", text: "Shows tour cards as soon as they're ready, while the text is still being written." }],
        },
        {
          label: "Assistant",
          parts: [
            { id: "understand", name: "Understand", tech: "Ollama", text: "The language model turns a sentence into search criteria, and remembers what was said earlier in the conversation." },
            { id: "filter", name: "Filter", tech: "Django", text: "Ordinary database queries remove every tour that breaks a firm requirement." },
            { id: "rank", name: "Rank", tech: "pgvector", text: "Compares meanings across languages, so a vague wish still finds the closest tours." },
            { id: "check", name: "Check", tech: "Django", text: "Looks each suggestion up in the live database before anyone sees it." },
          ],
        },
        {
          label: "Data",
          parts: [{ id: "tours", name: "Tours", tech: "PostgreSQL", text: "The only source of truth about which tours exist." }],
        },
      ],
      journey: {
        title: "“Somewhere calm by the sea, not too expensive”",
        steps: [
          { at: "traveller", text: "Someone types a wish, with no dates and no filters." },
          { at: "widget", text: "The chat sends it and gets ready to show cards." },
          { at: "understand", text: "The model picks out what matters: seaside, calm, low budget." },
          { at: "filter", text: "Tours that can't fit are removed." },
          { at: "tours", text: "Only tours that really exist come back." },
          { at: "rank", text: "“Calm” isn't a filter, so the rest are sorted by meaning." },
          { at: "check", text: "Each suggestion is verified one last time. If nothing fits, it says so." },
          { at: "widget", text: "The cards appear first, and the written reply follows." },
        ],
      },
    },
    decision: {
      title: "The model never decides what exists",
      choice:
        "The easy way is to let the model answer freely. We kept it away from the facts instead: it understands and it writes, and plain database queries choose the tours.",
      cost: "Sometimes the right answer is to recommend nothing. That's one of the three acceptance scenarios, and it passes.",
    },
    results: [
      "Top suggestions that fit a vague request went from 20% to 46%.",
      "All three acceptance scenarios pass.",
      "It fits into the client's existing code without changing any of it.",
    ],
    details: [
      "Hybrid retrieval: hard database filters first, then multilingual semantic re-ranking with pgvector.",
      "Precision@3 on vague requests rose from 20% to 46%, and intent accuracy on follow-up turns reached 92%.",
      "Streamed responses, conversation memory, and a suite of more than 1,400 tests, packaged with Docker.",
    ],
  },

  hamsynet: {
    problem:
      "A private organisation had outgrown its old system. It needed its members, its hierarchy, its roles and its internal files in one place, in Arabic, for people who aren't technical.",
    solution:
      "I rebuilt it from scratch, alone, as a small management system. The whole interface is in Arabic and reads from right to left, and what each person can do follows their real position in the organisation.",
    map: {
      layers: [
        {
          label: "People",
          parts: [
            { id: "member", name: "Member", text: "Finds their information and files in one place, in Arabic." },
            { id: "lead", name: "Bureau lead", text: "Manages the people and the territory they are responsible for, and nothing beyond it." },
          ],
        },
        {
          label: "Screen",
          parts: [{ id: "app", name: "Arabic interface", tech: "Next.js", text: "Designed from right to left from the start, for people who aren't technical." }],
        },
        {
          label: "API",
          parts: [
            { id: "signin", name: "Sign-in", tech: "JWT", text: "Short-lived access with a refresh token, both in cookies that scripts can't read. Passwords are hashed with Argon2." },
            { id: "rights", name: "Permissions", tech: "Fastify", text: "Asks two questions: does this role allow it, and is this inside the person's territory?" },
            { id: "workers", name: "Workers", tech: "BullMQ", text: "Seven queues take the slow work: notifications, virus scanning, email, exports and more." },
          ],
        },
        {
          label: "Data",
          parts: [
            { id: "db", name: "Records", tech: "PostgreSQL", text: "26 data models, reached through a connection pooler." },
            { id: "queue", name: "Queue and cache", tech: "Redis", text: "Holds the jobs waiting for a worker, and answers that are needed often." },
            { id: "files", name: "Files", tech: "Cloudflare R2", text: "Internal files live in object storage, outside the database." },
          ],
        },
      ],
      journey: {
        title: "A change that many members should hear about",
        steps: [
          { at: "lead", text: "A bureau lead makes the change." },
          { at: "app", text: "The interface sends it to the API." },
          { at: "signin", text: "The API checks who is asking." },
          { at: "rights", text: "It checks the role, then the territory." },
          { at: "db", text: "The change is saved." },
          { at: "queue", text: "The notifications are queued, so nobody waits for them." },
          { at: "workers", text: "A worker sends them in the background." },
          { at: "member", text: "Each member concerned is notified." },
        ],
      },
    },
    decision: {
      title: "Permissions that follow the real hierarchy",
      choice:
        "A simple admin and user split would have been quicker. In this organisation, authority depends on the level and on the territory, so I modelled that: each right is granted for a role, inside a given area.",
      cost: "Every request has to be checked against both, which is far more work than a simple split.",
    },
    results: [
      "The old system is replaced by one platform, entirely in Arabic.",
      "More than 240 tests run against a real database, a real queue and real file storage.",
      "It's complete and hosted. Out of respect for the client, there's no public link and no screenshots.",
    ],
    details: [
      "Fastify, Prisma and PostgreSQL behind a connection pooler, with 26 data models.",
      "Redis for caching, idempotency and seven BullMQ queues, including virus scanning and materialized-view refreshes.",
      "Prometheus metrics, with OpenTelemetry and Sentry hooks, from the start.",
      "A strictly typed API layer ran on a full mock backend during development, then switched to the real one with a single environment variable.",
    ],
  },

  "esi-flow": {
    problem:
      "When something breaks at school, someone has to hear about it, assign it and follow it until it's fixed. ESI had no single place to do that.",
    solution:
      "I led a team of five that built it. Staff and students report a problem, admins decide what happens to it, and technicians handle the repair. Everyone sees where it stands.",
    map: {
      layers: [
        {
          label: "People",
          parts: [
            { id: "reporter", name: "Staff or student", text: "Reports a problem, with a photo if it helps." },
            { id: "admin", name: "Admin", text: "Accepts or refuses requests, assigns technicians and manages equipment." },
            { id: "tech", name: "Technician", text: "Sees their own tasks and updates them as the work moves." },
          ],
        },
        {
          label: "Screen",
          parts: [{ id: "app", name: "Web app", tech: "Next.js", text: "A different dashboard for each role, in English and French." }],
        },
        {
          label: "API",
          parts: [
            { id: "requests", name: "Requests", tech: "Express", text: "A request is being reviewed, accepted or refused." },
            { id: "tasks", name: "Interventions", tech: "Express", text: "The repair itself, from To Do to Completed. Its progress also updates the equipment." },
            { id: "jobs", name: "Scheduled jobs", tech: "node-cron", text: "Every night, and on the first of each month, they open the maintenance requests that are due." },
            { id: "notify", name: "Notifications", tech: "Email", text: "Tells the right people, in the app and by email." },
          ],
        },
        {
          label: "Data",
          parts: [
            { id: "db", name: "Records", tech: "PostgreSQL", text: "Users, equipment, requests, interventions and notifications, through Sequelize." },
            { id: "photos", name: "Photos", tech: "Cloudinary", text: "Pictures of the problem are stored outside the database." },
          ],
        },
      ],
      journey: {
        title: "A projector stops working",
        steps: [
          { at: "reporter", text: "Someone reports it, with a photo." },
          { at: "requests", text: "The request is saved as “Reviewing”." },
          { at: "notify", text: "Every admin is told, in the app and by email." },
          { at: "admin", text: "An admin accepts it and assigns a technician." },
          { at: "tasks", text: "A task is created, and the projector is marked as needing maintenance." },
          { at: "tech", text: "The technician fixes it and completes the task." },
          { at: "db", text: "The projector goes back to “Working” by itself." },
          { at: "reporter", text: "The person who reported it hears that it's done." },
        ],
      },
    },
    decision: {
      title: "Let the calendar report problems too",
      choice:
        "Most systems wait for something to break. Here, equipment can have a maintenance interval or a season, and scheduled jobs open the request when the day comes.",
      cost: "The jobs run inside the API, which keeps the hosting simple, but the server has to be awake at that hour.",
    },
    results: [
      "Live today, with the app on Vercel and the API on Render.",
      "One request goes from report to repair without leaving the platform.",
      "Preventive maintenance opens its own requests.",
    ],
    details: [
      "I designed the system and the database, coordinated the team in Agile sprints, and wrote most of the Express and PostgreSQL backend.",
      "JWT sign-in, with a separate dashboard for each of the three roles.",
      "Equipment-status charts, filterable tables that can be exported, and a dark mode.",
    ],
  },

  khatma: {
    problem:
      "Memorizing the Quran takes years. It needs a plan, daily work and constant revision, and it's hard to keep track of all that alone.",
    solution:
      "I'm designing and building Khatma alone. The first version is live, for students who manage their own plan: they log each day, and the platform keeps their revision and progress up to date.",
    map: {
      layers: [
        {
          label: "People",
          parts: [
            { id: "student", name: "Student", text: "Follows a memorization plan and logs each day's work. This is what the first version covers." },
            { id: "later", name: "Teacher and parent", tech: "Planned", text: "Planned for V2. A teacher will need an ijaza, checked by an admin, before supervising anyone." },
          ],
        },
        {
          label: "Screen",
          parts: [{ id: "app", name: "Installable app", tech: "Next.js", text: "Works in the browser, and can be installed on a phone like any other app." }],
        },
        {
          label: "API",
          parts: [
            { id: "session", name: "Session", tech: "Fastify", text: "Keeps the student signed in. Passwords are hashed with Argon2." },
            { id: "validate", name: "Validation", tech: "Zod", text: "Refuses anything that doesn't have the expected shape." },
            { id: "progress", name: "Plan and revision", tech: "Fastify", text: "Works out plans, daily logs, revision cycles and progress." },
          ],
        },
        {
          label: "Data",
          parts: [{ id: "db", name: "Records", tech: "PostgreSQL", text: "22 data models that depend on each other, through Prisma." }],
        },
      ],
      journey: {
        title: "A student logs today's work",
        steps: [
          { at: "student", text: "They write down what they memorized today." },
          { at: "app", text: "The app sends it to the API." },
          { at: "session", text: "The API recognises the student." },
          { at: "validate", text: "The entry is checked." },
          { at: "progress", text: "The plan and the revision cycle move forward." },
          { at: "db", text: "The day is saved." },
          { at: "app", text: "The memorization map shows the new progress." },
        ],
      },
    },
    decision: {
      title: "Prototype everything, then ship one part",
      choice:
        "I first built the complete vision as a demo that ran only in the browser, with every role. Then I built a real backend for a single journey, the student who works alone, and put that online.",
      cost: "The demo's engine had to be replaced by the real one, and teachers and parents have to wait for V2.",
    },
    results: [
      "V1 is live, on a real backend with more than 500 automated tests.",
      "I'm now redesigning the product from the ground up.",
      "Teachers, parents and a native app are planned for V2.",
    ],
    details: [
      "Fastify, Prisma and PostgreSQL, with session-based sign-in and Argon2 password hashing.",
      "The hardest part was keeping 22 related data models and their rules coherent as the platform grew.",
      "An installable PWA, entirely in Arabic and right to left.",
    ],
  },

  pharmaflow: {
    problem:
      "The pharmacy's desktop software was never kept up to date. A missing product went unnoticed until a customer asked for it.",
    solution:
      "Now staff flag a missing product from their phone the moment they notice it. The manager works from one shared list, and marks each product as ordered once it's bought.",
    map: {
      layers: [
        {
          label: "People",
          parts: [
            { id: "staff", name: "Staff", text: "Flag what's missing from their phone, in a few seconds." },
            { id: "manager", name: "Manager", text: "Orders from one list, and manages the staff accounts." },
          ],
        },
        {
          label: "Screen",
          parts: [{ id: "app", name: "Web app", tech: "Next.js", text: "Bottom navigation on a phone, a sidebar on a computer. It's hosted separately from the API." }],
        },
        {
          label: "API",
          parts: [
            { id: "guard", name: "Front door", tech: "Express", text: "Limits how many requests one visitor can send, and only answers web pages from an approved list." },
            { id: "identity", name: "Identity", tech: "JWT", text: "Reads a signed cookie that scripts on the page can't touch." },
            { id: "rules", name: "Rules", tech: "Zod", text: "Checks the role, then the shape of the data." },
          ],
        },
        {
          label: "Data",
          parts: [{ id: "db", name: "Products and users", tech: "MongoDB", text: "Each product remembers who flagged it and who ordered it." }],
        },
      ],
      journey: {
        title: "The manager orders a missing product",
        steps: [
          { at: "manager", text: "They press “Mark Ordered” on the list." },
          { at: "app", text: "The app sends the request, with its cookie." },
          { at: "guard", text: "The API checks where it comes from, and how often." },
          { at: "identity", text: "The cookie says who is asking." },
          { at: "rules", text: "Ordering needs an admin. Anyone else gets a 403." },
          { at: "db", text: "The product is saved as ordered, with the manager's name." },
          { at: "app", text: "It moves from the “Needed” list to the “Ordered” one." },
        ],
      },
    },
    decision: {
      title: "Two separate programs",
      choice:
        "The interface and the API could have been a single project. I split them, so each one can be updated, moved or scaled without touching the other.",
      cost: "They live at two addresses, so the cookies and the list of allowed sites have to be set up exactly right.",
    },
    results: [
      "Live in production, for a real pharmacy.",
      "One shared list for the whole team, up to date from any phone.",
      "It works from the smallest phones to a desktop screen.",
    ],
    details: [
      "Next.js 16 with TanStack Query, and an Express 5 API with MongoDB and Mongoose.",
      "JWT in HttpOnly cookies, Zod validation, rate limiting, Helmet and CORS.",
      "Removing a user also removes the products linked to them, which fixed a data-integrity bug. Admins can delete products in bulk.",
    ],
  },

  "refactoring-swarm": {
    problem:
      "Cleaning up code is repetitive: find what's wrong, fix it, check that nothing broke, and start again. Could AI agents run that loop on their own?",
    solution:
      "In a team of five, we gave each agent one job. The Auditor makes a plan, the Fixer applies it, and the Judge checks the result. I wrote the three agents and the loop that connects them.",
    run: {
      steps: [
        {
          agent: "auditor",
          title: "Reads three files and makes a plan",
          text: "It finds 8 issues, including code that doesn't even start, and writes a plan with 4 actions.",
          score: 1.94,
          code: "def calculate_sum(a, b)  # Manque le deux-points\n    return a + b",
        },
        {
          agent: "fixer",
          title: "Applies the plan",
          text: "It repairs the missing colon first, then adds documentation and renames a constant.",
          score: 1.94,
          code: "def calculate_sum(a, b):\n    return a + b",
        },
        {
          agent: "judge",
          title: "Measures the result",
          text: "The score jumps to 6.67. These files came with no tests. When there are some and they fail, the errors go back to the Fixer, up to 10 times.",
          score: 6.67,
          code: "def calculate_sum(a, b):\n    return a + b",
        },
        {
          agent: "auditor",
          title: "Second run: looks again",
          text: "Only 3 small issues are left, all in the same file.",
          score: 6.67,
          code: "def calculate_sum(a, b):\n    return a + b",
        },
        {
          agent: "fixer",
          title: "Finishes the job",
          text: "It documents the file and the function.",
          score: 6.67,
          code: '"""This module provides a simple function to calculate the sum of two numbers."""\n\ndef calculate_sum(a, b):\n    """Calculates the sum of two numbers."""\n    return a + b',
        },
        {
          agent: "judge",
          title: "Gives a perfect score",
          text: "Nothing is left to report, and the code is rated 10 out of 10.",
          score: 10,
          code: '"""This module provides a simple function to calculate the sum of two numbers."""\n\ndef calculate_sum(a, b):\n    """Calculates the sum of two numbers."""\n    return a + b',
        },
      ],
    },
    decision: {
      title: "The Judge runs real tools",
      choice:
        "An AI could have graded the work of another AI. Instead, the Judge runs pytest and Pylint, the tools Python developers use, and the tests decide whether the loop stops.",
      cost: "Tools only see what they check. With no tests in this folder, a function that counts forever got a note about its bug instead of a fix, and still scored full marks.",
    },
    results: [
      "From 1.94 to 10 out of 10 in two runs, with the log in the repository.",
      "The loop stops by itself: when no test fails, after 10 tries, or when nothing improves.",
      "The code is open source.",
    ],
    details: [
      "Python, with Gemini as the language model behind the agents.",
      "The agents share one state object, so the Judge's errors become the Fixer's next instructions.",
      "File access goes through a sandbox that refuses any path outside the target folder.",
    ],
  },

  "cse-website": {
    problem:
      "The club brings together over 1,000 students, and it needed a public home for its events, its partners and its members.",
    solution:
      "I contributed to the site as a frontend developer. I built components used across its pages, and the band of sponsors that keeps scrolling.",
    decision: {
      title: "A sponsor band that follows you",
      choice:
        "A band like this usually loops on a timer. This one reacts to the direction you scroll, so it feels connected to the page.",
    },
    results: ["Live today, at cse.club.", "I also led the club as its president in 2025 and 2026."],
    details: ["Responsive components in Next.js, TypeScript and Tailwind CSS.", "An infinite slider with direction-reactive animation."],
  },

  "esi-run": {
    problem:
      "A transport network has to manage its users, its passes and its complaints, without losing a single record.",
    solution:
      "I built a desktop app that does all three. Staff create accounts, issue and validate passes, and follow each complaint until it's resolved.",
    decision: {
      title: "Plain files, thoroughly tested",
      choice:
        "The data is saved in simple CSV files, so the app needs no database. To trust them, I tested that every type of record is the same after being saved and loaded again.",
      cost: "Plain files suit a single computer. Several people working at once would need a real database.",
    },
    results: [
      "Accounts, passes and complaints in a single app.",
      "Every type of record survives being saved and loaded again.",
      "The code is open source.",
    ],
    details: [
      "Java and JavaFX, with the business rules kept apart from the screens.",
      "Test programs for users, passes, complaints and persistence.",
    ],
  },
};

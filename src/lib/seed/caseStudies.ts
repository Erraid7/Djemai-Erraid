import type { CaseStudy } from "@/lib/types";

/**
 * The story behind each project, by slug. Kept apart from `projects.ts` so
 * these texts stay on the server: menus and search only need the short facts.
 *
 * Checked in December 2026 against each project's repository, and for the AI
 * assistant against the internship's final report.
 */
export const caseStudies: Record<string, CaseStudy> = {
  "ai-tour-assistant": {
    demo: "tours",
    problem:
      "People don't think in search filters. They want “a calm family weekend near Algiers, not too expensive”, often in a mix of languages, and a strict form answers with an empty list. A language model understands them, but it can also invent a tour, a price or a date, and the company would have to answer for it.",
    solution:
      "A chat assistant that joins the existing platform, built by a team of two as a Django service and a React widget. It understands the request, asks for what's missing one question at a time, and shows real tours with their price and a booking link. The model runs on the company's own hardware, so conversations never leave it.",
    map: {
      layers: [
        {
          label: "People",
          parts: [{ id: "traveller", name: "Traveller", text: "Writes in French, English, Arabic or basic Darija, in their own words. No account needed." }],
        },
        {
          label: "Screen",
          parts: [{ id: "widget", name: "Chat widget", tech: "React", text: "Shows the tour cards as soon as they're found, while the reply is still being written. It turns right to left for Arabic." }],
        },
        {
          label: "Understand the request",
          parts: [
            { id: "remember", name: "1. Remember", tech: "Python", text: "Reloads what was already said, so nobody is asked the same thing twice and a budget can be corrected later." },
            { id: "understand", name: "2. Read", tech: "Ollama", text: "The language model turns the sentence into structured fields: destination, dates, budget, people, theme." },
            { id: "clean", name: "3. Clean up", tech: "Python", text: "Dates, durations, budgets and place names are resolved by code, because a model gets arithmetic wrong." },
            { id: "decide", name: "4. Decide", tech: "Python", text: "Plain logic chooses what to do: search, ask one question, redirect, or hand over to support." },
          ],
        },
        {
          label: "Answer it",
          parts: [
            { id: "search", name: "5. Search", tech: "pgvector", text: "Strict SQL filters keep only tours that are open, available and within budget. Semantic ranking then puts the closest ones first." },
            { id: "write", name: "6. Write", tech: "Ollama", text: "The model writes two or three sentences about the tours that were found, and nothing else." },
            { id: "check", name: "7. Check", tech: "Python", text: "Compares every tour, price and group size in the reply with the database. A sentence it can't confirm is removed." },
          ],
        },
        {
          label: "Data",
          parts: [{ id: "tours", name: "Tours and sessions", tech: "PostgreSQL", text: "The only source of truth about what can be booked." }],
        },
      ],
      journey: {
        title: "“Somewhere calm by the sea, not too expensive”",
        steps: [
          { at: "traveller", text: "Someone types a wish, with no dates and no filters." },
          { at: "remember", text: "The conversation so far is loaded." },
          { at: "understand", text: "The model picks out what matters: seaside, calm, low budget." },
          { at: "clean", text: "“Not too expensive” becomes a budget the database can use." },
          { at: "decide", text: "There is enough to search, so no question is needed." },
          { at: "search", text: "Tours that don't fit are removed, and the rest are sorted by meaning." },
          { at: "tours", text: "Only tours that can be booked come back." },
          { at: "widget", text: "The cards appear straight away." },
          { at: "write", text: "The model writes a short reply about them." },
          { at: "check", text: "Every price and tour in it is verified before anyone reads it." },
        ],
      },
    },
    decision: {
      title: "The model proposes, the database decides",
      choice:
        "Letting a model answer freely would have been quicker to build. We use it in two steps out of seven, to understand and to write. Ordinary code does the rest, so the behaviour is predictable and can be tested.",
      cost: "Sometimes the right answer is no tour at all. Asked for a luxury cruise in the Maldives, the assistant says it has none and suggests widening the search.",
    },
    results: [
      "All three acceptance scenarios pass: a guided request, a request with no match, and a request in Darija.",
      "On a GPU, tour cards appear after 1.8 seconds and the full answer after about 4.",
      "It joins the client's platform without changing its code, and an automated test compares every original file to prove it.",
      "Requests that find nothing are logged, so the business can see which tours its customers are missing.",
    ],
    details: [
      "Self-hosted Qwen3 through Ollama, with BGE-M3 multilingual embeddings: no paid API, and no conversation sent abroad.",
      "Hybrid retrieval (RAG) inside PostgreSQL: SQL filters and pgvector ranking work on the same data, so they can't fall out of step. On vague requests, this more than doubled the share of relevant suggestions.",
      "Streaming with Server-Sent Events, signed conversation tokens, a limit of 20 requests an hour per visitor, and protection against prompt injection.",
      "We fine-tuned a LoRA adapter for Darija, measured it, and rejected it: it broke the structured output the search depends on. Darija remains the weakest language.",
      "More than 1,400 pytest tests, and labelled messages to evaluate each language.",
    ],
  },

  hamsynet: {
    problem:
      "The organisation had outgrown its old system. Member records, positions and documents had to live in one place, in Arabic, with each office seeing only the territory it is responsible for.",
    solution:
      "A right-to-left web application on top of a Fastify API, with a member directory, an organisation chart, positions, approval requests, analytics and digitally signed membership cards. I then moved the data from the old system and put the whole platform into production.",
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
            { id: "rights", name: "Permissions", tech: "Fastify", text: "Asks two questions: does this person's position allow it, and is this inside their territory?" },
            { id: "workers", name: "Workers", tech: "BullMQ", text: "Seven queues take the slow work: notifications, virus scanning, email, exports and more." },
          ],
        },
        {
          label: "Data",
          parts: [
            { id: "db", name: "Records", tech: "PostgreSQL", text: "26 data models with their audit history, reached through a connection pooler." },
            { id: "queue", name: "Queue and cache", tech: "Redis", text: "Holds the jobs waiting for a worker, and answers that are needed often." },
            { id: "files", name: "Files", tech: "Garage (S3)", text: "Internal files live in S3-compatible storage on the client's own server, outside the database." },
          ],
        },
      ],
      journey: {
        title: "A change that many members should hear about",
        steps: [
          { at: "lead", text: "A bureau lead makes the change." },
          { at: "app", text: "The interface sends it to the API." },
          { at: "signin", text: "The API checks who is asking." },
          { at: "rights", text: "It checks the position, then the territory." },
          { at: "db", text: "The change is saved." },
          { at: "queue", text: "The notifications are queued, so nobody waits for them." },
          { at: "workers", text: "A worker sends them in the background." },
          { at: "member", text: "Each member concerned is notified." },
        ],
      },
    },
    decision: {
      title: "Permissions follow the organisation chart",
      choice:
        "A right belongs to a position, inside a territory. When someone takes or leaves a position, their access changes with it, and no administrator has to remember to do it.",
      cost: "Every request has to be checked against the position and the territory, which is far more work than a simple split between users and admins.",
    },
    results: [
      "In production on the client's own server, in place of the old system.",
      "More than 6,400 member records migrated, with an import that can run twice without creating duplicates.",
      "More than 250 tests run against a real database, a real queue and real file storage.",
    ],
    details: [
      "Eight Docker services on a private VPS: Caddy for HTTPS, Next.js, the API, a job worker, PostgreSQL, PgBouncer, Redis and Garage.",
      "Every update backs up the database, runs the migrations, checks the service's health and runs automated smoke tests. One command restores the previous version.",
      "Seven BullMQ queues for notifications, email, exports and virus scanning.",
      "A hardened server: SSH keys, a firewall, fail2ban, and backups with a tested restore.",
      "Audit history, idempotent requests, Prometheus metrics, and membership cards with a signed QR code.",
    ],
  },

  "esi-flow": {
    problem:
      "Equipment failures at school were reported informally, with no single place to assign and follow a repair.",
    solution:
      "A web platform that covers the whole life of a request, with a dashboard for each role. Planned maintenance opens its own requests when the date comes. I led the team of five, designed the architecture and the database, and wrote most of the backend.",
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
      title: "The calendar reports problems too",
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
      "Express API with Sequelize and PostgreSQL, scheduled jobs and email notifications, delivered in Agile sprints.",
      "JWT sign-in, with a separate dashboard for each of the three roles.",
      "Equipment-status charts, filterable tables that can be exported, and a dark mode.",
    ],
  },

  khatma: {
    problem:
      "Memorizing the Quran takes years, and older pages fade while new ones are learned. Paper notebooks can't tell a student which pages need attention today, and someone looking for a teacher online can't easily tell who is really qualified.",
    solution:
      "An installable web app that gives a student a clear, finite list for each day, and connects those who want one with a teacher whose ijaza, the traditional license to teach the Quran, was checked first. Teachers, guardians, supervisors and administrators each have their own space, and one account can hold several roles.",
    features: [
      {
        who: "Student",
        items: [
          "A plan at their own pace, starting from what they already know, or for revision alone",
          "Today's new pages and revision in one list that can really be finished",
          "A map of all 604 pages: solid, weak, in progress or not started",
          "A log of mistakes, streaks, milestones and progress over the weeks",
          "Search for a verified teacher, book lessons and send recorded recitations",
          "Printable certificates that anyone can verify with a QR code",
        ],
      },
      {
        who: "Teacher",
        items: [
          "An application with their ijazas and a recitation for each reading",
          "A study circle, free or paid, with join requests and proof of payment",
          "A dashboard that puts the students who need help first",
          "Plans for each student, from ready-made or personal templates",
          "Lessons with booking hours, attendance, reports and homework",
          "Answers to recorded recitations, messages to the circle, and certificates",
        ],
      },
      {
        who: "Guardian",
        items: [
          "Accounts for children, with no email or password of their own",
          "A child's space opened on the family device, and locked there with the guardian's password",
          "Progress, lessons and milestones of every child in one place",
          "Following an older student with a code that works once",
          "Moving an account to another guardian, or handing it over once the child grows up",
        ],
      },
      {
        who: "Supervisor",
        items: [
          "A queue of teacher applications, the longest wait first",
          "The ijaza and the recitation side by side, with eight points to check for each reading",
          "Questions to the teacher, or a hand-over to another supervisor",
          "Approval of all the readings, or only the ones that pass",
        ],
      },
      {
        who: "Administrator",
        items: [
          "An overview of the platform, with what needs attention first",
          "Accounts and roles: name supervisors, correct a name, suspend an account",
          "Announcements for everyone or for one group",
          "Ready-made plans, the readings on offer and the kinds of mistakes",
          "A permanent log of who did what, when and why",
        ],
      },
      {
        who: "Everyone",
        items: [
          "An interface designed in Arabic, right to left, in light and dark",
          "Phone or computer, and installable like any other app",
          "Work logged offline is sent later, and never saved twice",
          "Notifications in the app and by email, with quiet hours",
        ],
      },
    ],
    map: {
      layers: [
        {
          label: "People",
          parts: [
            { id: "student", name: "Student", text: "Follows a plan, alone or with a teacher, and logs each day's work." },
            { id: "teacher", name: "Teacher", text: "Follows the students of one study circle. Can only teach once their ijaza has been approved." },
            { id: "guardian", name: "Guardian", text: "Runs the accounts of their children, and follows older students who agree to it." },
            { id: "supervisor", name: "Supervisor", text: "Checks teachers' ijazas and recitations, and decides which readings they may teach." },
            { id: "admin", name: "Administrator", text: "Manages accounts, roles, announcements and settings. Every action is kept in a log." },
          ],
        },
        {
          label: "Screen",
          parts: [{ id: "app", name: "Installable app", tech: "Next.js", text: "One app for everyone. Each account sees only the spaces its roles open." }],
        },
        {
          label: "API",
          parts: [
            { id: "access", name: "Session and roles", tech: "Fastify", text: "Knows who is asking and what they may do. Passwords are hashed with Argon2." },
            { id: "validate", name: "Validation", tech: "TypeBox", text: "Refuses anything that doesn't have the expected shape." },
            { id: "progress", name: "Plan and revision", tech: "Fastify", text: "Works out plans, daily lists, revision and progress." },
            { id: "jobs", name: "Scheduled jobs", text: "Send reminders and emails, close finished lessons and delete old recordings." },
          ],
        },
        {
          label: "Data",
          parts: [
            { id: "db", name: "Records", tech: "PostgreSQL", text: "48 data models that depend on each other, through Prisma." },
            { id: "files", name: "Private files", tech: "Cloudflare R2", text: "Photos, ijazas, recitations and payment proofs. They open only through links that expire." },
          ],
        },
      ],
      journey: {
        title: "A teacher hears a recitation sent from home",
        steps: [
          { at: "student", text: "They record the pages they memorized." },
          { at: "app", text: "The app asks for a place to store the recording." },
          { at: "access", text: "The API recognises the student, and signs a link for that one file." },
          { at: "files", text: "The recording goes straight to private storage." },
          { at: "teacher", text: "The teacher gets a notification, listens, and marks two pages to repeat." },
          { at: "progress", text: "The recitation counts as a revision, and the two pages become due." },
          { at: "db", text: "The answer and the new state of the pages are saved together." },
          { at: "app", text: "The student reads the answer, and finds the two pages in their daily list." },
        ],
      },
    },
    decision: {
      title: "The revision engine is pure logic",
      choice:
        "The code that decides what to revise never touches the database or the clock. It can be checked against more than 120 recorded cases, so a change can't silently alter a student's plan.",
      cost: "Everything it needs has to be loaded and passed to it, which takes more code around it.",
    },
    results: [
      "The new version is finished for all five kinds of users, and was tested in a real browser against its own backend.",
      "Once it was complete, I audited the whole backend, across the roles as well as inside each one.",
      "The first version is online, for students who follow their own plan. The new one comes next.",
      "A native mobile app is planned for later.",
    ],
    details: [
      "Fastify, Prisma and PostgreSQL, with 48 data models, about 200 API routes and more than 1,300 backend tests.",
      "More than 440 frontend tests, on top of the checks in a real browser.",
      "The frontend's TypeScript types are the API contract, shared with the backend.",
      "Files go straight from the browser to private storage. Each upload link takes one file, once, so a document can't be swapped after it was checked.",
      "Entries made offline are queued and sent later, without being saved twice.",
      "The whole interface was designed right to left, in Arabic, for phones first.",
    ],
  },

  wasl: {
    problem:
      "Research cooperation projects are declared in scattered ways, so nobody can say how many were submitted, which programmes work, or why projects are refused.",
    solution:
      "Four separate workspaces for researchers, institutions, the ministry and the super administrator, with project tracking, support requests, failure analysis and an interactive map of partner countries.",
    map: {
      layers: [
        {
          label: "People",
          parts: [
            { id: "researcher", name: "Researcher", text: "Declares projects, from a first intention to the final decision, and asks for support when something blocks." },
            { id: "institution", name: "Institution", text: "Verifies the accounts of its own researchers and follows their projects." },
            { id: "ministry", name: "Ministry", text: "Sees the whole country: programmes, partners, results and reasons for failure." },
          ],
        },
        {
          label: "Screen",
          parts: [{ id: "views", name: "Pages", tech: "jQuery", text: "In English, French and Arabic, light or dark. Every page and form still works without JavaScript." }],
        },
        {
          label: "My PHP framework",
          parts: [
            { id: "router", name: "Router", tech: "PHP", text: "The single entry point. It checks the role and the security token before any page runs." },
            { id: "services", name: "Business rules", tech: "PHP", text: "Decides which status can follow which, who owns a record, and what must be saved together." },
            { id: "models", name: "Models", tech: "PHP", text: "The only place where SQL is written, always as prepared statements." },
          ],
        },
        {
          label: "Data",
          parts: [
            { id: "db", name: "Records", tech: "MySQL", text: "42 tables linked by 63 foreign keys, with a history of every change." },
          ],
        },
      ],
      journey: {
        title: "A project is refused, and the reason is not lost",
        steps: [
          { at: "institution", text: "An institution verifies a researcher's account." },
          { at: "researcher", text: "The researcher declares a project and submits it to a programme." },
          { at: "views", text: "Later the answer comes back: refused. They record it in the form." },
          { at: "router", text: "The request is accepted only with the right role and a valid token." },
          { at: "services", text: "A refusal needs at least one reason, so the form can't skip it." },
          { at: "models", text: "The status, the reasons and the history are saved together, or not at all." },
          { at: "db", text: "The project keeps its full story." },
          { at: "ministry", text: "The ministry sees which reasons come back most, by programme and by field." },
        ],
      },
    },
    decision: {
      title: "No framework, on purpose",
      choice:
        "The course required plain PHP. I wrote the router, the database layer, the sessions and the view classes, so I had to solve what a framework usually hides: CSRF protection, access rules, transactions and escaping.",
      cost: "About 25,000 lines of PHP to write and test, including parts a framework would have given me.",
    },
    results: [
      "154 automated tests, with more than 3,400 checks, all passing.",
      "Every page stayed under 0.4 seconds with more than 1,000 projects loaded, measured locally.",
      "Complete in three languages, with the Arabic version laid out right to left.",
    ],
    details: [
      "Object-oriented MVC with a service layer: SQL lives only in the models, and every query is a prepared statement.",
      "Role and ownership checks on every action, CSRF tokens on every form, and escaped output.",
      "Interactive map with Leaflet, dashboards with Chart.js, and CSV exports.",
      "Audit log, email outbox, and jQuery and Ajax that only add comfort.",
    ],
  },

  pharmaflow: {
    problem:
      "The pharmacy's desktop software was never kept up to date. A missing product went unnoticed until a customer asked for it.",
    solution:
      "A phone-friendly web app backed by a secured API. Staff report a missing product the moment they notice it. The manager orders from one shared list and controls the staff accounts.",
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
      title: "Two independent deployments",
      choice:
        "The interface and the API are hosted separately, so one can be updated or moved without touching the other.",
      cost: "They live at two addresses, so the cookies and the list of allowed sites have to be set up exactly right.",
    },
    results: [
      "In production, used by a real pharmacy.",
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
      "Cleaning up code is repetitive: find the issues, fix them, check that nothing broke, and start again.",
    solution:
      "Three agents share one state. The Auditor makes a plan, the Fixer applies it, and the Judge checks the result. When tests fail, the Judge's errors become the Fixer's next instructions, for 10 attempts at most. I wrote the agents and the loop, in a team of five.",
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
        "The Judge doesn't give opinions. It runs pytest and Pylint, the tools Python developers use, so the result is measured and not guessed by another model.",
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
      "The club needed a public home for its events, partners and members, and its datathon needed its own identity and registration page.",
    solution:
      "Responsive components for the club's site, including its sponsor band. On DATAHACK 2.0, I built the navigation bar and the footer, and worked on the hero, mentors, partners and about sections.",
    decision: {
      title: "A sponsor band that follows you",
      choice:
        "A band like this usually loops on a timer. This one reacts to the direction you scroll, so it feels connected to the page.",
    },
    results: ["Both sites are online today.", "I went on to lead the club as its president, in 2025 and 2026."],
    details: [
      "Next.js, React and Tailwind CSS on both sites.",
      "Built in a team, through Git and code merges.",
      "An infinite slider with direction-reactive animation.",
    ],
  },

  "esi-run": {
    problem:
      "A transport network has to issue and validate passes and follow complaints, without losing a record.",
    solution:
      "A JavaFX desktop application where staff create accounts, issue and validate passes, and follow each complaint until it's resolved. Its business rules are kept separate from its screens.",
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
      "Object-oriented design in Java, with inheritance across pass and user types.",
      "Test programs for users, passes, complaints and persistence.",
    ],
  },
};

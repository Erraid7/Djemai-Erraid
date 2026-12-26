# DJEMAI Mohamed Erraid: Portfolio

A portfolio built as an API client. Requests are listed on the left, the answer
opens as a page in the middle, and a panel you can open explains what just
happened, in plain words first.

**Live:** [djemai-erraid.vercel.app](https://djemai-erraid.vercel.app)

## Highlights

- **Real requests:** every page, and every section of the home page, is the answer to a request you can see, edit and send again.
- **Case studies:** each project explains the problem, the solution, one hard decision and the result. The main ones have a map of the system, with a real request you can follow through it.
- **Playground:** a small working app with its screen, its request and its data side by side. The server refuses what a role isn't allowed to do.
- **Trip assistant:** a rule-based remake of the AI Tour Assistant, with made-up trips. It understands English, French, Arabic and some Darija, and never suggests a trip that isn't on its list.
- **Page or JSON:** switch any answer between the two. Search everything with `Ctrl/⌘ + K`.
- **Hidden routes:** three addresses aren't linked anywhere.
- **Evidence-backed skills:** the project count beside a skill is computed from the projects' actual stacks.
- **Live loading:** on a slow connection, a loading screen counts the fonts and photos that really arrived, then opens onto the page.
- **Dark and light themes:** follow the system until you choose one.
- **Built for everyone:** content works without JavaScript, animations respect reduced motion, and every page is checked for accessibility in both themes.

## Stack

- **App:** Next.js 16 (App Router), React 19, TypeScript
- **UI:** Tailwind CSS 4, Radix UI, cmdk, Lucide icons
- **Email:** Resend, for the contact form
- **Media:** local screenshots in three sizes, and Cloudinary
- **Tests:** Vitest and Playwright, run by GitHub Actions
- **Hosting:** Vercel

## Run it locally

Requires Node.js 22 or newer.

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

The contact form needs three variables. Copy `.env.example` to `.env.local` and
fill them in. Everything else works without them.

## Scripts

- `npm run dev`: development server
- `npm run build`: production build, including the type check
- `npm run lint`: ESLint
- `npm test`: unit tests for the API routes and content
- `npm run photos`: smaller copies of the photos, to run after adding a screenshot
- `npm run test:e2e`: browser tests against a production build (uses your installed Chrome)

The tests never send real email.

## Where things live

- `src/app/`: the pages, with the endpoints in `src/app/api/`
- `src/components/client/`: the three panes, search and the playground, starting from `Workspace.tsx`
- `src/components/site/`: everything else on the pages
- `src/lib/routes.ts`: which request belongs to which page
- `src/lib/playground.ts`: the playground's rules
- `src/lib/tours.ts`: the trip assistant's rules
- `src/lib/discovery.ts`: the hidden-route game
- `src/lib/loading.ts`: the loading screen's rules
- `docs/`: the source of my CV and of my GitHub profile page
- `src/app/globals.css`: colours for both themes, and the animations

## Editing content

- **Profile and bio:** `src/lib/seed/profile.ts`
- **Projects:** the facts in `src/lib/seed/projects.ts`, the stories in `src/lib/seed/caseStudies.ts`, both typed by `src/lib/types.ts`
- **Skills:** `src/lib/seed/skills.ts`
- **Experience:** `src/lib/seed/experience.ts`
- **Services:** `src/lib/seed/services.ts`
- **Buttons, headings and other interface text:** `src/lib/i18n/en.ts`

Every project gets its own page. It needs a one-line `tagline`, a `tint` colour,
a story, and either a screenshot or a headline number for its card.

## Adding a language

1. Copy `src/lib/i18n/en.ts` and translate it.
2. Translate the content in `src/lib/seed/`.
3. Choose the language and its direction in `src/lib/i18n/index.ts`.

The layout already mirrors itself for right-to-left languages.

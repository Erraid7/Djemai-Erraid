# DJEMAI Mohamed Erraid: Portfolio

A developer portfolio that works like an API client. Pick a request from the
sidebar (or edit the URL bar), hit **Send**, and the response renders as a page
instead of raw JSON.

**Live:** [djemai-erraid.vercel.app](https://djemai-erraid.vercel.app)

## Highlights

- **Real endpoints:** every view is a genuine request to a Next.js Route Handler, visible in the network tab.
- **Shareable state:** each request has its own link, such as [`#GET:/api/projects/1`](https://djemai-erraid.vercel.app/#GET:/api/projects/1), and Back and Forward work.
- **Evidence-backed skills:** the project count beside a skill is computed from the projects' actual stacks.
- **Hidden routes:** some endpoints aren't listed anywhere. The URL bar is your friend.
- **Regular pages too:** every listed project has its own page, such as [/projects/khatma](https://djemai-erraid.vercel.app/projects/khatma), for search engines and sharing.
- **Search palette:** `Ctrl/⌘ + K` searches every endpoint, project and technology.

## Stack

- **App:** Next.js 16 (App Router), React 19, TypeScript
- **UI:** Tailwind CSS 4, Radix UI, cmdk, Lucide icons
- **Email:** Resend, for the contact form
- **Media:** Cloudinary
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
- `npm run test:e2e`: browser tests against a production build (uses your installed Chrome)

The tests never send real email.

## Where things live

- `src/app/api/`: the endpoints
- `src/app/projects/`: the regular project pages
- `src/components/client/`: the views and the client interface, starting from `PortfolioClient.tsx`
- `src/lib/seed/`: all site content
- `src/lib/collections.ts`: what the sidebar lists
- `src/lib/discovery.ts`: the hidden-route game

## Editing content

- **Profile and bio:** `src/lib/seed/profile.ts`
- **Projects:** `src/lib/seed/projects.ts`, typed by `src/lib/types.ts`
- **Skills:** `src/lib/seed/skills.ts`
- **Experience:** `src/lib/seed/experience.ts`
- **Services:** `src/lib/seed/services.ts`

A project with `pinned: true` also needs an entry in `src/lib/collections.ts`.
The tests fail if the two disagree.

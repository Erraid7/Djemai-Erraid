import { isOnline } from "@/lib/projects";
import { profile } from "./profile";
import { projects } from "./projects";
import { skillCategories } from "./skills";

// Derived from the seed data instead of typed by hand, so the numbers on the
// home page can't drift out of date when a project or skill is added.
const deployedCount = projects.filter(isOnline).length;
const skillCount = skillCategories.reduce((n, c) => n + c.items.length, 0);

export type HomeData = typeof home;

export const home = {
  name: profile.name,
  role: profile.role,
  photoUrl: profile.photoUrl,
  status: `${profile.role} · ${profile.seeking}`,
  tagline:
    "Every page on this site is the answer to a real API request. Ask for something and watch it arrive.",
  stats: [
    { value: String(projects.length), label: "projects built" },
    { value: String(deployedCount), label: "live deployments" },
    // Not derivable from seed data. Counted as test cases in the two solo
    // backends' repos (Khatma: 1,333, HamsyNet: 257) in December 2026, rounded
    // down. Team projects are deliberately excluded.
    { value: "1,500+", label: "automated tests in my solo backends" },
    { value: String(skillCount), label: "technologies & practices" },
  ],
  about: profile.bio[0]!,
  projects: projects.map(({ id, slug, name, summary, status }) => ({
    id,
    slug,
    name,
    summary,
    status,
  })),
  cvUrl: profile.cvUrl,
  howToUse: [
    "Pick a request on the left, or type one in the bar and press Send.",
    "The answer opens in the middle. Switch to JSON to see the raw data.",
    "Open Technical details to see what just happened. Some routes aren't listed anywhere.",
  ],
};

/** Served by /api/home and rendered into the page's initial HTML. */
export const homeEnvelope = { status: 200, statusText: "OK", data: home };

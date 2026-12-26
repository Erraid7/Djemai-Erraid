import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GET as getProjects } from "@/app/api/projects/route";
import { GET as getSkills } from "@/app/api/skills/route";
import { optimizedMedia } from "@/lib/media";
import { caseStudies } from "@/lib/seed/caseStudies";
import { profile } from "@/lib/seed/profile";
import { projects } from "@/lib/seed/projects";
import { services } from "@/lib/seed/services";
import type { Project } from "@/lib/types";

const ids = projects.map((p) => p.id);

async function filterByStack(stack: string): Promise<number[]> {
  const url = `http://localhost/api/projects?stack=${encodeURIComponent(stack)}`;
  const { data } = await (await getProjects(new Request(url))).json();
  return (data as Project[]).map((p) => p.id);
}

it("the CV behind the download buttons exists, as a PDF", () => {
  expect(readFileSync(`public${profile.cvUrl}`).subarray(0, 5).toString()).toBe("%PDF-");
});

describe("projects", () => {
  it("have unique ids", () => {
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("give every link either a URL or a reason it is missing", () => {
    for (const { name, links } of projects) {
      const all = [links.live, links.github, links.demoVideo, ...(links.extra ?? [])];
      for (const link of all) {
        expect(link.available ? link.url : link.reason, name).toBeTruthy();
      }
    }
  });

  it("have a card to show: a screenshot or a headline number", () => {
    for (const p of projects) {
      expect(p.media[p.cover ?? 0] ?? p.art ?? p.metrics?.[0], p.name).toBeTruthy();
    }
  });

  it("only point at local screenshots that exist, in every size (npm run photos)", () => {
    const local = projects.flatMap((p) => [...p.media, ...(p.art ? [p.art] : [])]).filter((m) => m.src.startsWith("/"));
    expect(local.length).toBeGreaterThan(0);
    const sizes = local.flatMap(({ src }) => [280, 1100, 1600].map((width) => optimizedMedia(src, width)));
    expect(new Set(sizes).size).toBe(new Set(local.map((m) => m.src)).size * 3);
    for (const src of sizes) expect(existsSync(`public${src}`), src).toBe(true);
  });

  it("each have a story, and no story is left without a project", () => {
    expect(Object.keys(caseStudies).sort()).toEqual(projects.map((p) => p.slug).sort());
  });

  it("have maps whose journeys only visit parts that exist", () => {
    for (const [slug, { map }] of Object.entries(caseStudies)) {
      if (!map) continue;
      const parts = map.layers.flatMap((l) => l.parts.map((p) => p.id));
      expect(new Set(parts).size, slug).toBe(parts.length);
      for (const step of map.journey.steps) expect(parts, slug).toContain(step.at);
    }
  });

  it("show something on their page: screenshots, a map or a run", () => {
    for (const p of projects) {
      const study = caseStudies[p.slug]!;
      expect(p.media.length > 0 || study.map || study.run, p.name).toBeTruthy();
    }
  });

  it("never link to a confidential one", () => {
    const { links, media } = projects.find((p) => p.slug === "hamsynet")!;
    // Only the pictures made for this site, whose data is invented.
    for (const { src } of media) expect(src).toMatch(/^\/screenshots\/hamsynet-/);
    expect([links.live.url, links.github.url, links.demoVideo.url]).toEqual([undefined, undefined, undefined]);
  });

  it("exist for every service example", () => {
    for (const s of services) {
      if (s.exampleProjectId) expect(ids, s.title).toContain(s.exampleProjectId);
    }
  });
});

describe("stack filter", () => {
  it("opens exactly the projects each skill counts", async () => {
    const { data } = await (await getSkills()).json();
    const skills = (data as { items: { name: string; projects: { id: number }[] }[] }[])
      .flatMap((c) => c.items)
      .filter((s) => s.projects.length > 0);
    expect(skills.length).toBeGreaterThan(0);
    for (const s of skills) {
      expect(await filterByStack(s.name), s.name).toEqual(s.projects.map((p) => p.id));
    }
  });

  it("does not confuse Java with JavaScript", async () => {
    const java = projects.filter((p) => p.stack.includes("Java")).map((p) => p.id);
    expect(await filterByStack("java")).toEqual(java);
  });

  it("accepts free text and returns nothing for unknown tech", async () => {
    expect((await filterByStack("express")).length).toBeGreaterThan(0);
    expect(await filterByStack("cobol")).toEqual([]);
  });
});

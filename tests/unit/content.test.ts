import { describe, expect, it } from "vitest";
import { GET as getProjects } from "@/app/api/projects/route";
import { GET as getSkills } from "@/app/api/skills/route";
import { collections } from "@/lib/collections";
import { projects } from "@/lib/seed/projects";
import { services } from "@/lib/seed/services";
import type { Project } from "@/lib/types";

const ids = projects.map((p) => p.id);

async function filterByStack(stack: string): Promise<number[]> {
  const url = `http://localhost/api/projects?stack=${encodeURIComponent(stack)}`;
  const { data } = await (await getProjects(new Request(url))).json();
  return (data as Project[]).map((p) => p.id);
}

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

  it("are in the sidebar exactly when pinned", () => {
    const listed = collections
      .flatMap((c) => c.items)
      .flatMap((i) => i.url.match(/^\/api\/projects\/(\d+)$/)?.[1] ?? [])
      .map(Number);
    const pinned = projects.filter((p) => p.pinned).map((p) => p.id);
    expect(listed.sort()).toEqual(pinned.sort());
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

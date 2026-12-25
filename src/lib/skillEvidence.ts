import { projects } from "@/lib/seed/projects";
import { matchesTech, skillCategories, type Skill } from "@/lib/seed/skills";

/** The projects that back up a skill, found through each project's stack. */
export const projectsUsing = (skill: Skill) =>
  projects.filter((p) => p.stack.some((tech) => matchesTech(skill, tech)));

export function skillsForPage() {
  return skillCategories.map(({ id, label, blurb, items }) => ({
    id,
    label,
    blurb,
    items: items.map((skill) => ({
      name: skill.name,
      level: skill.level,
      projects: projectsUsing(skill).map(({ slug, name }) => ({ slug, name })),
    })),
  }));
}

export type SkillGroup = ReturnType<typeof skillsForPage>[number];
export type SkillEntry = SkillGroup["items"][number];

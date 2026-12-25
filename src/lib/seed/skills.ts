/**
 * Skills, with an explicit proficiency level per item.
 *
 * A flat list of technology names can't answer the question a visitor
 * actually has -- "which of these does he *master*?" -- so every skill
 * carries a `level`, and `/api/skills` cross-references each one against
 * `projects[].stack` to attach the real projects it shipped in. The project
 * evidence is objective and derived from data already in this repo; the level
 * is the one editorial judgement here.
 *
 * Level definitions (keep these honest -- they're shown to visitors verbatim):
 *   core    -- daily driver. Shipped repeatedly, would take ownership of it.
 *   strong  -- comfortable and shipped, but less mileage than the core stack.
 *   working -- used it, still building depth. Not a claim of mastery.
 *
 * `aliases` exist because project stacks spell some of these differently
 * ("JWT" vs "JWT Authentication", "Express" vs "Express.js"). Matching is
 * case-insensitive and checks aliases, so the evidence lookup doesn't silently
 * miss a project.
 */

export type SkillLevel = "core" | "strong" | "working";

export type Skill = {
  name: string;
  level: SkillLevel;
  /** Alternate spellings used in `projects[].stack`. */
  aliases?: string[];
};

export type SkillCategory = {
  id: string;
  label: string;
  /** One line on what this category actually means in practice. */
  blurb: string;
  items: Skill[];
};

export const skillCategories: SkillCategory[] = [
  {
    id: "frontend",
    label: "Frontend",
    blurb: "Responsive, accessible interfaces, in one language or several.",
    items: [
      { name: "Next.js", level: "core" },
      { name: "React", level: "core", aliases: ["Next.js"] },
      { name: "TypeScript", level: "core" },
      { name: "Tailwind CSS", level: "core", aliases: ["Tailwind"] },
      { name: "JavaScript (ES6+)", level: "core", aliases: ["JavaScript"] },
      { name: "HTML5", level: "strong", aliases: ["HTML"] },
      { name: "CSS3", level: "strong", aliases: ["CSS"] },
      { name: "TanStack Query", level: "working" },
    ],
  },
  {
    id: "backend",
    label: "Backend",
    blurb: "Secure, tested APIs, from data model to deployment.",
    items: [
      // Express and Fastify both run on Node, so their projects count here too.
      { name: "Node.js", level: "core", aliases: ["Node", "Express", "Express.js", "Fastify"] },
      { name: "Express.js", level: "core", aliases: ["Express"] },
      { name: "REST API design", level: "core" },
      { name: "JWT Authentication", level: "core", aliases: ["JWT", "JWT auth"] },
      { name: "Fastify", level: "strong" },
      { name: "Django", level: "strong" },
      { name: "Django REST Framework", level: "strong", aliases: ["DRF"] },
      { name: "PHP", level: "working" },
      { name: "BullMQ", level: "working" },
      { name: "Zod", level: "working" },
      { name: "OAuth", level: "working" },
    ],
  },
  {
    id: "database",
    label: "Database",
    blurb: "Schemas designed around the rules of the business.",
    items: [
      { name: "PostgreSQL", level: "core", aliases: ["Postgres"] },
      { name: "Prisma ORM", level: "core", aliases: ["Prisma"] },
      { name: "SQL schema design", level: "core" },
      { name: "Sequelize", level: "strong" },
      { name: "Redis", level: "strong" },
      { name: "MongoDB", level: "strong", aliases: ["Mongo"] },
      { name: "Mongoose", level: "strong" },
      { name: "MySQL", level: "working" },
      { name: "pgvector", level: "working" },
      { name: "Firebase", level: "working" },
    ],
  },
  {
    id: "ai",
    label: "AI & Agents",
    blurb: "Assistants grounded in real data, and agents that check their own work.",
    items: [
      { name: "Python", level: "strong" },
      { name: "LLM APIs", level: "strong" },
      { name: "Multi-agent systems", level: "strong" },
      { name: "Semantic search & RAG", level: "working", aliases: ["Semantic search", "RAG"] },
      { name: "Ollama", level: "working" },
      { name: "Swarm intelligence", level: "working" },
    ],
  },
  {
    id: "languages",
    label: "Languages & Fundamentals",
    blurb: "Object-oriented design, beyond the web.",
    items: [
      { name: "Java", level: "strong" },
      { name: "JavaFX", level: "working" },
    ],
  },
  {
    id: "devops",
    label: "Testing & DevOps",
    blurb: "Tested before release, then deployed and backed up.",
    items: [
      { name: "Git", level: "core" },
      { name: "GitHub", level: "core" },
      { name: "Vercel", level: "core" },
      { name: "Vitest", level: "strong" },
      { name: "Integration testing", level: "strong" },
      { name: "Docker", level: "strong" },
      { name: "Render", level: "strong" },
      { name: "Linux servers", level: "working", aliases: ["Linux VPS"] },
      { name: "Caddy", level: "working" },
      { name: "S3 storage", level: "working", aliases: ["Garage (S3)", "Cloudflare R2"] },
    ],
  },
  {
    id: "design",
    label: "Design & UI",
    blurb: "Interfaces that are clear, consistent and accessible.",
    items: [
      { name: "Figma", level: "strong" },
      { name: "Design systems", level: "strong" },
      { name: "Component libraries", level: "strong" },
    ],
  },
];

/**
 * True when one entry in a project's `stack` refers to this skill.
 * Case-insensitive, alias-aware. Shared by `/api/skills` and the command
 * palette so both agree on what counts as evidence.
 */
export function matchesTech(skill: Skill, tech: string): boolean {
  const t = tech.trim().toLowerCase();
  if (skill.name.toLowerCase() === t) return true;
  return (skill.aliases ?? []).some((a) => a.toLowerCase() === t);
}

/**
 * Does a project's stack satisfy a `?stack=` query?
 *
 * A known skill name uses the same matcher as the counts on the Skills page,
 * so a badge saying "4 projects" always opens exactly those 4. Anything else
 * is treated as free text: "express" still finds "Express.js".
 */
export function stackMatches(stack: string[], query: string): boolean {
  const q = query.trim().toLowerCase();
  const skill = skillCategories
    .flatMap((c) => c.items)
    .find((s) => s.name.toLowerCase() === q);
  return stack.some((tech) =>
    skill ? matchesTech(skill, tech) : tech.toLowerCase().includes(q),
  );
}

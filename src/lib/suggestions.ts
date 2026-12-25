import type { ApiRequest, PageKey } from "@/lib/routes";
import { t } from "@/lib/i18n";
import { PLAYGROUND_URL } from "@/lib/playground";
import { projectPath } from "@/lib/projects";
import type { Project } from "@/lib/types";

export type Suggestion = { label: string; request: ApiRequest; body?: unknown };

const get = (label: string, url: string): Suggestion => ({ label, request: { method: "GET", url } });
const s = t.suggestions;

const contact: Suggestion = { label: s.contact, request: { method: "POST", url: "/api/contact" } };
const login: Suggestion = {
  label: s.login,
  request: { method: "POST", url: "/api/auth/login" },
  body: { email: "you@example.com", password: "please" },
};
const refused: Suggestion = {
  label: s.refused,
  request: { method: "PATCH", url: PLAYGROUND_URL },
  body: { id: 1, role: "worker" },
};
const missing = get(s.missing, "/api/unicorns");

const BY_PAGE: Record<PageKey, Suggestion[]> = {
  home: [refused, missing],
  projects: [get(s.usesReact, "/api/projects?stack=React"), refused],
  services: [contact, get(s.pharmaflow, "/api/projects/pharmaflow")],
  skills: [get(s.usesPostgres, "/api/projects?stack=PostgreSQL"), get(s.experience, "/api/experience")],
  experience: [get(s.internship, "/api/projects/ai-tour-assistant"), contact],
  about: [login, get(s.experience, "/api/experience")],
  playground: [refused, get(s.pharmaflow, "/api/projects/pharmaflow")],
  contact: [get(s.services, "/api/services"), get(s.projects, "/api/projects")],
};

/** What to try after looking at a page. */
export const suggestionsFor = (page?: PageKey) => BY_PAGE[page ?? "home"];

/** What to try after a project: others built with the same main tool, then hiring me. */
export function suggestionsForProject(project: Project): Suggestion[] {
  const tech = project.stack[0]!;
  return [get(s.sameTech(tech), `/api/projects?stack=${encodeURIComponent(tech)}`), contact];
}

/** The project whose page this is, if any. */
export const projectAt = (projects: Project[], pathname: string) =>
  projects.find((p) => projectPath(p) === pathname);

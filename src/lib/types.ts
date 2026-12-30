export type MediaItem =
  | { type: "image"; src: string; alt: string }
  | { type: "video"; src: string; poster?: string; alt: string };

export type ProjectAvailability = {
  available: boolean;
  reason?: string;
};

/** One link slot. `label` overrides the default button text ("Live site", …). */
export type ProjectLink = ProjectAvailability & { url?: string; label?: string };

/** Link buttons beyond the three standard slots — these always need a label. */
export type ExtraProjectLink = ProjectLink & { label: string };

/**
 * Where a project stands today. Drives the status badge and the home page's
 * "live deployments" count, so keep it honest:
 *   live           — in production at a public URL
 *   demo           — a public demo is up; the full product is still being built
 *   hosted-private — deployed and in use, but confidential (no public link)
 *   internship     — an internship deliverable, owned by the client
 *   completed      — finished and not hosted (CLI tools, desktop apps)
 */
export type ProjectStatusKind =
  | "live"
  | "demo"
  | "hosted-private"
  | "internship"
  | "completed";

export type ProjectStatus = { kind: ProjectStatusKind; label: string };

/** A headline number shown large on the project page. Keep every one sourced. */
export type ProjectMetric = {
  value: string;
  label: string;
  /** The same thing for people who don't know the technical term. */
  plain?: string;
};

export type Project = {
  id: number;
  slug: string;
  name: string;
  /** For tight spots like tabs, when the full name would be cut off. */
  shortName?: string;
  role: string;
  status: ProjectStatus;
  /** One short line for people who don't write code. */
  tagline: string;
  /** Backdrop colour for this project's screenshots, taken from its own UI. */
  tint: string;
  /** Index into `media` of the screenshot used on cards. Defaults to 0. */
  cover?: number;
  summary: string;
  metrics?: ProjectMetric[];
  stack: string[];
  media: MediaItem[];
  /** Shown under the pictures, when people should know something about them. */
  mediaNote?: string;
  /** A drawing for a project that has no screenshots. Its card labels it as one. */
  art?: { src: string; alt: string };
  links: {
    live: ProjectLink;
    github: ProjectLink;
    demoVideo: ProjectLink;
    extra?: ExtraProjectLink[];
  };
};

/** One box of a system map. `tech` is what it's made with, when that helps. */
export type SystemPart = { id: string; name: string; tech?: string; text: string };

export type SystemMap = {
  /** From people at the top to data at the bottom. */
  layers: { label: string; parts: SystemPart[] }[];
  /** One real situation, step by step. `at` is the id of a part. */
  journey: { title: string; steps: { at: string; text: string }[] };
};

/** A logged run of Refactoring Swarm's agents. */
export type AgentRun = {
  steps: {
    agent: "auditor" | "fixer" | "judge";
    title: string;
    text: string;
    /** Code quality out of 10 once this step is done. */
    score: number;
    code: string;
  }[];
};

export type CaseStudy = {
  problem: string;
  solution: string;
  /** What each kind of user can do, for products with several. */
  features?: { who: string; items: string[] }[];
  map?: SystemMap;
  run?: AgentRun;
  /** Opens with a small version to try, when there are no screenshots to show. */
  demo?: "tours";
  /** One choice that shaped the project, and what it cost. */
  decision: { title: string; choice: string; cost?: string };
  results: string[];
  /** The technical side, for people who want it. */
  details: string[];
};

export type ApiEnvelope<T> = {
  status: number;
  statusText: string;
  data: T;
  tests?: { label: string; pass: boolean }[];
  _meta?: { time: number; size: number };
};

import { describe, expect, it } from "vitest";
import { PAGES, pageForRequest, parseRequest, requestForPage } from "@/lib/routes";
import { projects } from "@/lib/seed/projects";

describe("pages and requests", () => {
  it("lead back to each other", () => {
    const paths = [...PAGES.map((p) => p.path), ...projects.map((p) => `/projects/${p.slug}`)];
    for (const path of paths) expect(pageForRequest(requestForPage(path)), path).toBe(path);
  });

  it("keep the technology filter", () => {
    const request = requestForPage("/projects", "Tailwind CSS");
    expect(request.url).toBe("/api/projects?stack=Tailwind%20CSS");
    expect(pageForRequest(request)).toBe("/projects?stack=Tailwind%20CSS");
  });

  it("open a project by its old numeric id", () => {
    expect(pageForRequest({ method: "GET", url: "/api/projects/2" })).toBe("/projects/khatma");
  });

  it("have no page for unknown projects or the wrong method", () => {
    expect(pageForRequest({ method: "GET", url: "/api/projects/99" })).toBeNull();
    expect(pageForRequest({ method: "GET", url: "/api/contact" })).toBeNull();
  });
});

describe("parseRequest", () => {
  it.each([
    ["/api/coffee", "GET", "/api/coffee"],
    ["post /api/auth/login", "POST", "/api/auth/login"],
    ["#GET:/api/projects/2", "GET", "/api/projects/2"],
    ["#/api/skills", "GET", "/api/skills"],
  ])("reads %s", (text, method, url) => {
    expect(parseRequest(text)).toEqual({ method, url });
  });

  it.each(["", "projects", "#content", "https://example.com/api/x"])("ignores %j", (text) => {
    expect(parseRequest(text)).toBeNull();
  });
});

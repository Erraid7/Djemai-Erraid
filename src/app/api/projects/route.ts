import { NextResponse } from "next/server";
import { projects } from "@/lib/seed/projects";
import { stackMatches } from "@/lib/seed/skills";

/**
 * GET /api/projects
 * GET /api/projects?stack=Prisma   -- only projects shipped with that tech
 *
 * The `stack` filter is what the Skills view links into: clicking a skill
 * fires a real, shareable request rather than filtering in component state.
 * See `stackMatches` for how a query is matched.
 */
export async function GET(request: Request) {
  const stack = new URL(request.url).searchParams.get("stack")?.trim();

  if (!stack) {
    return NextResponse.json({
      status: 200,
      statusText: "OK",
      data: projects,
    });
  }

  const matched = projects.filter((p) => stackMatches(p.stack, stack));

  return NextResponse.json({
    status: 200,
    statusText: "OK",
    data: matched,
    tests: [
      { label: `filter: stack=${stack}`, pass: true },
      {
        label: `${matched.length} of ${projects.length} projects matched`,
        pass: matched.length > 0,
      },
    ],
  });
}

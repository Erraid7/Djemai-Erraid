import { NextResponse } from "next/server";
import { findProject } from "@/lib/projects";
import { caseStudies } from "@/lib/seed/caseStudies";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = findProject(id);

  if (!project) {
    return NextResponse.json(
      { status: 404, statusText: "Not Found", data: { error: `No project called "${id}".` } },
      { status: 404 },
    );
  }

  return NextResponse.json({
    status: 200,
    statusText: "OK",
    data: { ...project, caseStudy: caseStudies[project.slug] },
  });
}

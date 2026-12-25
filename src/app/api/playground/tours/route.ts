import { NextResponse } from "next/server";
import { tours } from "@/lib/seed/tours";
import { answerWish } from "@/lib/tours";

/** Every trip the assistant can suggest. */
export function GET() {
  return NextResponse.json({ status: 200, statusText: "OK", data: tours });
}

/** Ask for a trip in your own words: `{ "wish": "..." }`. Nothing is stored. */
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const outcome = answerWish((body as { wish?: unknown } | null)?.wish);
  if ("error" in outcome) {
    return NextResponse.json(
      { status: outcome.status, statusText: "Unprocessable Content", data: { error: outcome.error } },
      { status: outcome.status },
    );
  }
  return NextResponse.json({ status: 200, statusText: "OK", data: outcome.answer });
}

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { flagProduct, orderProduct, readList, STARTING_LIST, type Outcome } from "@/lib/playground";

const COOKIE = "playground";

async function currentList() {
  return readList((await cookies()).get(COOKIE)?.value);
}

/** An unreadable or missing body is just an empty one; the rules reject it. */
async function readBody(request: Request): Promise<Record<string, unknown>> {
  const body: unknown = await request.json().catch(() => null);
  return typeof body === "object" && body !== null ? (body as Record<string, unknown>) : {};
}

async function answer(outcome: Outcome) {
  const { status, statusText } = outcome;
  if ("error" in outcome) {
    return NextResponse.json({ status, statusText, data: { error: outcome.error } }, { status });
  }
  (await cookies()).set(COOKIE, JSON.stringify(outcome.list), {
    httpOnly: true,
    sameSite: "lax",
    path: "/api/playground",
    maxAge: 60 * 60 * 24,
  });
  return NextResponse.json({ status, statusText, data: outcome.list }, { status });
}

/** The visitor's own list. */
export async function GET() {
  return NextResponse.json({ status: 200, statusText: "OK", data: await currentList() });
}

/** Flag a missing product: `{ "name": "..." }`. */
export async function POST(request: Request) {
  const { name } = await readBody(request);
  return answer(flagProduct(await currentList(), name));
}

/** Mark one as ordered: `{ "id": 1, "role": "admin" }`. */
export async function PATCH(request: Request) {
  const { id, role } = await readBody(request);
  return answer(orderProduct(await currentList(), id, role));
}

/** Back to the starting list. */
export async function DELETE() {
  return answer({ status: 200, statusText: "OK", list: STARTING_LIST });
}

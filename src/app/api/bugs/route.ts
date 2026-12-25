import { NextResponse } from "next/server";
import { bugs } from "@/lib/seed/secrets";

// Unlisted on purpose -- see src/lib/discovery.ts.
export async function GET() {
  return NextResponse.json({ status: 200, statusText: "OK", data: bugs });
}

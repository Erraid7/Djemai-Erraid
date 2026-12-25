import { NextResponse } from "next/server";
import { homeEnvelope } from "@/lib/seed/home";

export async function GET() {
  return NextResponse.json(homeEnvelope);
}

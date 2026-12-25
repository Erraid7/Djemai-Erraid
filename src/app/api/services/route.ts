import { NextResponse } from "next/server";
import { faq, services, steps } from "@/lib/seed/services";

export async function GET() {
  return NextResponse.json({ status: 200, statusText: "OK", data: { services, steps, faq } });
}

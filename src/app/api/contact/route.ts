import { NextResponse } from "next/server";
import { Resend } from "resend";
import { CONTACT_LIMITS } from "@/lib/contact";
import { profile } from "@/lib/seed/profile";

// Best-effort limiter: memory is per server instance, so this slows down a
// casual flood rather than guaranteeing a global cap.
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 5;
const recent = new Map<string, number[]>();

function isRateLimited(ip: string) {
  const now = Date.now();
  for (const [key, times] of recent) {
    const live = times.filter((t) => now - t < WINDOW_MS);
    if (live.length > 0) recent.set(key, live);
    else recent.delete(key);
  }
  const times = recent.get(ip) ?? [];
  if (times.length >= MAX_PER_WINDOW) return true;
  recent.set(ip, [...times, now]);
  return false;
}

function fail(
  status: number,
  statusText: string,
  error: string,
  headers?: HeadersInit,
) {
  return NextResponse.json(
    { status, statusText, data: { error } },
    { status, headers },
  );
}

const badRequest = (error: string) => fail(400, "Bad Request", error);

const FALLBACK = `Please email me directly at ${profile.email}.`;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest("Invalid request body.");
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return badRequest("Invalid request body.");
  }

  const fields = body as Record<string, unknown>;
  const text = (key: string) => {
    const value = fields[key];
    return typeof value === "string" ? value.trim() : "";
  };

  // Rejected openly rather than faking success: if a browser extension ever
  // fills this in for a real person, they need to know it didn't go through.
  if (text("contact_ref")) {
    return badRequest(`This message looked automated. ${FALLBACK}`);
  }

  // Collapsed to one line because it ends up in the email subject.
  const name = text("name").replace(/\s+/g, " ");
  const email = text("email");
  const message = text("message");

  if (!name || !email || !message) {
    return badRequest("Name, email and message are required.");
  }
  if (
    name.length > CONTACT_LIMITS.name ||
    email.length > CONTACT_LIMITS.email ||
    message.length > CONTACT_LIMITS.message
  ) {
    return badRequest(
      `Too long: the limit is ${CONTACT_LIMITS.name} characters for the name and ${CONTACT_LIMITS.message} for the message.`,
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return badRequest("Invalid email address.");
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) {
    return fail(
      429,
      "Too Many Requests",
      `Too many messages in a short time. Try again in a few minutes, or email me at ${profile.email}.`,
      { "Retry-After": String(WINDOW_MS / 1000) },
    );
  }

  const {
    RESEND_API_KEY: apiKey,
    CONTACT_FROM_EMAIL: from,
    CONTACT_RECEIVER_EMAIL: to,
  } = process.env;
  if (!apiKey || !from || !to) {
    console.error("Contact form: missing email environment variables.");
    return fail(
      500,
      "Internal Server Error",
      `The contact form isn't available right now. ${FALLBACK}`,
    );
  }

  try {
    // The SDK reports API failures in `error` instead of throwing, so this
    // check is what stops a failed send from being shown as a success.
    const { error } = await new Resend(apiKey).emails.send({
      from,
      to,
      subject: `Portfolio Contact • ${name}`,
      replyTo: email,
      html: renderEmail({ name, email, message }),
    });
    if (error) throw error;
  } catch (error) {
    console.error("Contact form: sending failed.", error);
    return fail(
      502,
      "Bad Gateway",
      `Your message could not be sent. ${FALLBACK}`,
    );
  }

  return NextResponse.json(
    {
      status: 202,
      statusText: "Accepted",
      data: { message: "Message sent successfully." },
    },
    { status: 202 },
  );
}

function renderEmail(fields: { name: string; email: string; message: string }) {
  const name = escapeHtml(fields.name);
  const email = escapeHtml(fields.email);
  const message = escapeHtml(fields.message);

  return `
    <div style="font-family:Arial,sans-serif;max-width:700px;margin:auto;">
      <h2>New Portfolio Contact</h2>
      <table style="border-collapse:collapse;width:100%;">
        <tr>
          <td style="padding:8px;font-weight:bold;">Name</td>
          <td style="padding:8px;">${name}</td>
        </tr>
        <tr>
          <td style="padding:8px;font-weight:bold;">Email</td>
          <td style="padding:8px;"><a href="mailto:${email}">${email}</a></td>
        </tr>
      </table>
      <h3 style="margin-top:30px;">Message</h3>
      <div style="white-space:pre-wrap;background:#f6f6f6;padding:18px;border-radius:8px;">${message}</div>
    </div>
  `;
}

function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

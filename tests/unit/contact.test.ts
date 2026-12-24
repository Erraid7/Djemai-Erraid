import { beforeEach, describe, expect, it, vi } from "vitest";

const send = vi.hoisted(() => vi.fn());
vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

import { POST } from "@/app/api/contact/route";
import { CONTACT_LIMITS } from "@/lib/contact";

const valid = { name: "Ada", email: "ada@example.com", message: "Hello" };

// A fresh address per call keeps the rate limiter out of unrelated tests.
let visitor = 0;
function post(body: unknown, ip = `10.0.0.${++visitor}`) {
  return POST(
    new Request("http://localhost/api/contact", {
      method: "POST",
      headers: { "x-forwarded-for": ip },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

beforeEach(() => {
  send.mockReset().mockResolvedValue({ data: { id: "1" }, error: null });
  vi.stubEnv("RESEND_API_KEY", "test");
  vi.stubEnv("CONTACT_FROM_EMAIL", "from@example.com");
  vi.stubEnv("CONTACT_RECEIVER_EMAIL", "to@example.com");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("POST /api/contact", () => {
  it.each([
    ["an empty body", ""],
    ["null", "null"],
    ["an array", []],
    ["a non-string field", { ...valid, name: 5 }],
    ["a missing message", { ...valid, message: "  " }],
    ["an invalid email", { ...valid, email: "nope" }],
    ["a message over the limit", { ...valid, message: "x".repeat(CONTACT_LIMITS.message + 1) }],
    ["a filled honeypot", { ...valid, contact_ref: "bot" }],
  ])("rejects %s without sending", async (_label, body) => {
    expect((await post(body)).status).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });

  it("sends a valid message with replies going to the visitor", async () => {
    expect((await post(valid)).status).toBe(202);
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({ to: "to@example.com", replyTo: valid.email }),
    );
  });

  it("escapes HTML and keeps the subject on one line", async () => {
    await post({ ...valid, name: "A\nB", message: "<script>" });
    const email = send.mock.calls[0]![0];
    expect(email.subject).toBe("Portfolio Contact • A B");
    expect(email.html).toContain("&lt;script&gt;");
    expect(email.html).not.toContain("<script>");
  });

  it("reports a failure the provider returns instead of throwing", async () => {
    send.mockResolvedValue({ data: null, error: { message: "rejected" } });
    expect((await post(valid)).status).toBe(502);
  });

  it("reports missing configuration", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect((await post(valid)).status).toBe(500);
    expect(send).not.toHaveBeenCalled();
  });

  it("limits rapid messages per visitor", async () => {
    const codes: number[] = [];
    for (let i = 0; i < 6; i++) codes.push((await post(valid, "10.9.9.9")).status);
    expect(codes).toEqual([202, 202, 202, 202, 202, 429]);
    expect((await post(valid)).status).toBe(202);
  });
});

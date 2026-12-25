import { defineConfig } from "@playwright/test";

const PORT = 3105;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  // More than this can crash browsers on a busy laptop.
  workers: process.env.CI ? undefined : 4,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    // CI installs Playwright's Chromium; locally, use the Chrome you have.
    channel: process.env.CI ? undefined : "chrome",
    trace: "retain-on-failure",
  },
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}/robots.txt`,
    timeout: 120_000,
    // Blank on purpose, overriding .env.local: tests must never send real mail.
    env: {
      RESEND_API_KEY: "",
      CONTACT_FROM_EMAIL: "",
      CONTACT_RECEIVER_EMAIL: "",
    },
  },
});

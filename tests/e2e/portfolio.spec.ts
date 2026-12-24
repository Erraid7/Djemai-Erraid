import { expect, test, type Page } from "@playwright/test";

const message = (page: Page) => page.getByRole("textbox", { name: "message" });
const hash = (page: Page) => expect.poll(() => new URL(page.url()).hash);

test.beforeEach(async ({ page }) => {
  // Skip the intro animation.
  await page.addInitScript(() => sessionStorage.setItem("boot-sequence-shown", "1"));
});

test.describe("contact form", () => {
  test("opens from the home button without sending anything", async ({ page }) => {
    const posts: string[] = [];
    page.on("request", (r) => r.method() === "POST" && posts.push(r.url()));
    await page.goto("/");
    await page.getByRole("button", { name: "Get in touch" }).click();
    await expect(message(page)).toBeVisible();
    await hash(page).toBe("#POST:/api/contact");
    expect(posts).toEqual([]);
  });

  test("opens from a shared link", async ({ page }) => {
    await page.goto("/#POST:/api/contact");
    await expect(message(page)).toBeVisible();
  });

  test("opens from the search palette", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.keyboard.press("Control+k");
    await page.getByRole("option", { name: "/api/contact" }).click();
    await expect(message(page)).toBeVisible();
  });

  test("keeps the text when sending fails, then confirms success", async ({ page }) => {
    let status = 502;
    await page.route("**/api/contact", (route) =>
      route.fulfill({
        status,
        json: {
          status,
          statusText: "",
          data: status === 202 ? { message: "ok" } : { error: "Could not be sent." },
        },
      }),
    );
    await page.goto("/#POST:/api/contact");
    await page.getByRole("textbox", { name: "name" }).fill("Ada");
    await page.getByRole("textbox", { name: "email" }).fill("ada@example.com");
    await message(page).fill("Hello");
    const submit = page.getByRole("button", { name: "Send message" });

    await submit.click();
    await expect(page.getByText("Could not be sent.")).toBeVisible();
    await expect(message(page)).toHaveValue("Hello");

    status = 202;
    await submit.click();
    await expect(page.getByText("Message sent successfully")).toBeVisible();
  });
});

test("the address bar follows navigation after a shared link and Back", async ({ page }) => {
  await page.goto("/#GET:/api/projects/2");
  await expect(page.getByRole("heading", { name: "Khatma" })).toBeVisible();

  await page.getByRole("button", { name: "/api/skills" }).click();
  await hash(page).toBe("#GET:/api/skills");

  await page.goBack();
  await expect(page.getByRole("heading", { name: "Khatma" })).toBeVisible();

  await page.getByRole("button", { name: "/api/about" }).click();
  await hash(page).toBe("#GET:/api/about");
});

test("a slow response cannot replace a newer page", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/api/skills", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/");
  await page.getByRole("button", { name: "/api/skills" }).click();
  await page.getByRole("button", { name: "/api/experience" }).click();
  await expect(page.getByRole("heading", { name: "President" })).toBeVisible();

  const late = page.waitForResponse("**/api/skills");
  release();
  await (await late).finished();
  await page.waitForTimeout(200);
  await expect(page.getByRole("heading", { name: "President" })).toBeVisible();
});

test("the web fonts are applied", async ({ page }) => {
  await page.goto("/");
  const family = (selector: string) =>
    page.locator(selector).first().evaluate((el) => getComputedStyle(el).fontFamily);
  expect(await family("body")).toMatch(/^"?Inter/);
  expect(await family(".mono")).toMatch(/^"?JetBrains Mono/);
});

for (const width of [320, 390, 768, 1024]) {
  test(`the layout fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/#GET:/api/projects/1");
    const gallery = page.getByRole("group", { name: "Project media" });
    await expect(gallery).toBeVisible();
    for (const part of [page.getByRole("button", { name: "Send", exact: true }), gallery]) {
      const box = (await part.boundingBox())!;
      expect(box.x + box.width).toBeLessThanOrEqual(width);
    }

    await page.goto("/projects/khatma");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the home page has real content and project links", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/DJEMAI/);
    await expect(page.getByRole("link", { name: /Khatma/ })).toHaveAttribute("href", "/projects/khatma");
    await expect(page.locator("body")).not.toContainText("HamsyNet");
  });

  test("a project page has its case study and its own metadata", async ({ page }) => {
    await page.goto("/projects/khatma");
    await expect(page).toHaveTitle(/^Khatma/);
    await expect(page.getByRole("heading", { level: 1, name: "Khatma" })).toBeVisible();
    await expect(page.getByText("ijaza-verification").first()).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/projects\/khatma$/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/projects\/khatma\/opengraph-image/);
  });
});

test("project cards open in the client, and the page links back to it", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Khatma/ }).click();
  await hash(page).toBe("#GET:/api/projects/2");

  await page.getByRole("link", { name: "Page", exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/khatma$/);

  await page.getByRole("link", { name: "Open in the API client" }).click();
  await hash(page).toBe("#GET:/api/projects/2");
  await expect(page.getByRole("heading", { name: "Khatma" })).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/projects\/khatma$/);
  await page.getByRole("link", { name: "Contact" }).click();
  await expect(message(page)).toBeVisible();
});

test("a project page's first screenshot appears", async ({ page }) => {
  // Served locally so the test doesn't depend on Cloudinary.
  await page.route("https://res.cloudinary.com/**", (route) =>
    route.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="10"/>' }),
  );
  await page.goto("/projects/esi-flow");
  await expect(page.getByRole("img", { name: "ESI Flow Responsive WebApp" })).toHaveCSS("opacity", "1");
});

test("the hidden project has no public page", async ({ request }) => {
  expect((await request.get("/projects/hamsynet")).status()).toBe(404);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/projects/khatma");
  expect(sitemap).not.toContain("hamsynet");
});

test("the intro plays once, then reveals the page", async ({ browser }) => {
  const page = await (await browser.newContext()).newPage();
  await page.goto("/");
  const intro = page.getByRole("status", { name: "Loading portfolio" });
  await expect(intro).toBeVisible();
  await expect(intro).toBeHidden();
  await expect(page.locator("html")).not.toHaveClass(/boot-cover/);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(intro).toBeHidden();
});

test("robots.txt and every page's social image are served", async ({ request }) => {
  expect(await (await request.get("/robots.txt")).text()).toContain(".app/sitemap.xml");
  for (const path of ["/", "/projects", "/projects/khatma"]) {
    const html = await (await request.get(path)).text();
    const url = html.match(/property="og:image" content="([^"]+)"/)?.[1];
    expect(url, path).toBeTruthy();
    const image = await request.get(new URL(url!).pathname);
    expect(image.headers()["content-type"], path).toBe("image/png");
    expect((await image.body()).length, path).toBeGreaterThan(5_000);
  }
});

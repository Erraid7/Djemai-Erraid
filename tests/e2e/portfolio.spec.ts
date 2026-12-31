import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { profile } from "@/lib/seed/profile";

const PAGES = ["/", "/projects", "/projects/khatma", "/projects/hamsynet", "/projects/wasl", "/projects/ai-tour-assistant", "/projects/refactoring-swarm", "/services", "/skills", "/experience", "/about", "/playground", "/contact"];

const bar = (page: Page) => page.getByRole("region", { name: "Request bar" });
const address = (page: Page) => page.getByLabel("Request address");
/** The loading screen takes the mouse while it covers the page. */
const uncovered = (page: Page) => expect(page.locator("#loading-screen")).toBeHidden();
const response = (page: Page) => page.getByRole("region", { name: "Response" });
const requests = (page: Page) => page.getByRole("navigation", { name: "Requests" });
const message = (page: Page) => page.getByRole("textbox", { name: "Your message" });
const title = (page: Page, name: string | RegExp) => page.getByRole("heading", { level: 1, name });

test.describe("contact", () => {
  test("opens from the home page without sending anything", async ({ page }) => {
    const posts: string[] = [];
    page.on("request", (r) => r.method() === "POST" && posts.push(r.url()));
    await page.goto("/");
    await page.getByRole("main").getByRole("link", { name: "Start a project" }).first().click();
    await expect(message(page)).toBeVisible();
    await expect(address(page)).toHaveValue("/api/contact");
    await expect(response(page)).toContainText("Ready to send");
    expect(posts).toEqual([]);
  });

  test("a service preselects its topic", async ({ page }) => {
    await page.goto("/services");
    await page.locator("#backend-api").getByRole("link", { name: "Ask about this" }).click();
    await expect(page.getByRole("radio", { name: "A backend or API" })).toBeChecked();
  });

  test("leads to the common questions, which open one by one", async ({ page }) => {
    await page.goto("/contact");
    await page.getByRole("link", { name: "Read the common questions" }).click();
    await expect(page).toHaveURL(/\/services#questions$/);
    await expect(title(page, "Services")).toBeVisible();
    const answer = page.getByText("You get 6 months of free technical support");
    await expect(answer).toBeHidden();
    // Clicking while the page is still changing makes Playwright scroll it.
    await page.waitForFunction(() => !document.getAnimations().some((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith("::view-transition")));
    const question = page.getByRole("heading", { name: "What happens after the launch?" });
    await expect(question).toBeInViewport();
    await question.click();
    await expect(answer).toBeVisible();
    await expect(answer).toBeInViewport();
  });

  test("keeps the text when sending fails, then confirms success", async ({ page }) => {
    let status = 502;
    const sent: { message: string }[] = [];
    await page.route("**/api/contact", (route) => {
      sent.push(route.request().postDataJSON());
      return route.fulfill({
        status,
        json: { status, statusText: "", data: status === 202 ? { message: "ok" } : { error: "Could not be sent." } },
      });
    });
    await page.goto("/contact");
    await page.getByText("A web app", { exact: true }).click();
    await page.getByRole("textbox", { name: "Your name" }).fill("Ada");
    await page.getByRole("textbox", { name: "Your email" }).fill("ada@example.com");
    await message(page).fill("Hello");

    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Could not be sent.")).toBeVisible();
    await expect(message(page)).toHaveValue("Hello");
    expect(sent[0]!.message).toBe("About: A web app\n\nHello");

    // The request bar's Send button submits the same form.
    status = 202;
    await bar(page).getByRole("button", { name: "Send" }).click();
    await expect(page.getByRole("heading", { name: "Message sent" })).toBeVisible();
    await expect(page.getByText("ada@example.com")).toBeVisible();
    await expect(response(page)).toContainText("202");
  });
});

for (const path of ["/", "/about"]) {
  test(`the CV downloads from ${path}`, async ({ page }) => {
    await page.goto(path);
    await uncovered(page);
    const download = page.waitForEvent("download");
    await page.getByRole("main").getByRole("link", { name: "Download my CV" }).click();
    expect((await download).suggestedFilename()).toBe(profile.cvUrl?.slice(1));
    expect(await (await download).failure()).toBeNull();
  });
}

test.describe("request bar", () => {
  test("follows navigation and the Back button", async ({ page }) => {
    await page.goto("/");
    await expect(response(page)).toContainText("200");
    await requests(page).getByRole("link", { name: "Skills" }).click();
    await expect(title(page, /Skills/)).toBeVisible();
    await expect(address(page)).toHaveValue("/api/skills");
    await page.goBack();
    await expect(title(page, /Full-stack systems/)).toBeVisible();
    await expect(address(page)).toHaveValue("/api/home");
  });

  test("searches pages, projects and technologies", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Search the site/ }).click();
    const search = page.getByPlaceholder("Search pages");
    await search.fill("prisma");
    await expect(page.getByRole("option", { name: /ESI Run/ })).toBeHidden();
    await page.getByRole("option", { name: /Khatma/ }).click();
    await expect(page).toHaveURL(/\/projects\/khatma$/);

    await page.keyboard.press("Control+k");
    await search.fill("contact");
    await page.keyboard.press("Enter");
    await expect(message(page)).toBeVisible();
  });

  test("shows a real 404 for a page that doesn't exist", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/nothing-here");
    await expect(title(page, "This page doesn't exist")).toBeVisible();
    await expect(response(page)).toContainText("404");
    expect(errors).toEqual([]);
  });
});

test.describe("playground", () => {
  test("shows a refusal, then the same request succeeding as an admin", async ({ page }) => {
    await page.goto("/playground");
    await expect(response(page)).toContainText("200");
    const main = page.getByRole("main");
    await main.getByRole("button", { name: /Mark as ordered.*Ibuprofen/ }).click();
    await expect(main.getByText("Only an admin can mark a product as ordered.")).toBeVisible();
    await expect(response(page)).toContainText("403");

    await main.getByText("Admin", { exact: true }).click();
    await main.getByRole("button", { name: /Mark as ordered.*Ibuprofen/ }).click();
    await expect(main.getByRole("row", { name: /Ibuprofen/ })).toContainText("true");

    await main.getByLabel("Missing product").fill("Zinc 15mg");
    await main.getByRole("button", { name: "Flag it" }).click();
    await expect(main.getByRole("row", { name: /Zinc/ })).toContainText("false");

    // The list is kept for this visitor, until they start again.
    await page.reload();
    await expect(main.getByRole("row", { name: /Zinc/ })).toBeVisible();
    await main.getByRole("button", { name: "Start again" }).click();
    await expect(main.getByRole("row", { name: /Zinc/ })).toBeHidden();
  });

  test("works from the request bar too", async ({ page }) => {
    await page.goto("/playground");
    await expect(response(page)).toContainText("200");
    await bar(page).getByLabel("Method").selectOption("POST");
    const body = bar(page).getByLabel("What to send (JSON)");
    await body.fill("{ oops");
    await bar(page).getByRole("button", { name: "Send" }).click();
    await expect(bar(page).getByRole("alert")).toContainText("valid JSON");
    await body.fill('{ "name": "Zinc 15mg" }');
    await bar(page).getByRole("button", { name: "Send" }).click();
    await expect(page.getByRole("main").getByRole("row", { name: /Zinc/ })).toBeVisible();
    await expect(response(page)).toContainText("201");
  });

  test("runs on the home page without taking over the request bar", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Technical details", exact: true }).click();
    await page.getByRole("button", { name: /Mark as ordered.*Paracetamol/ }).click();
    await expect(page.getByText("Only an admin can mark a product as ordered.")).toBeVisible();
    await expect(address(page)).toHaveValue("/api/home");
    await expect(page.getByRole("group", { name: "Requests sent so far" })).toContainText("PATCH");
  });
});

test("a short page ends at its footer, with nothing to scroll into", async ({ page }) => {
  for (const [width, height] of [[1500, 900], [390, 844]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/about");
    if (width < 1024) await page.getByRole("button", { name: "Open menu" }).click();
    await requests(page).getByRole("button", { name: "Log in" }).click();
    await expect(response(page)).toContainText("401");
    const below = await page.evaluate(() => {
      const footer = [...document.querySelectorAll("footer")].at(-1)!;
      return document.documentElement.scrollHeight - Math.max(innerHeight, footer.getBoundingClientRect().bottom + scrollY);
    });
    expect(below).toBeLessThanOrEqual(1);
  }
});

test("too many requests are refused until some time has passed", async ({ page }) => {
  await page.goto("/playground");
  const main = page.getByRole("main");
  const answers = main.getByRole("list", { name: "The server's answers" });
  await main.getByRole("button", { name: "Send 10 quickly" }).click();
  await expect(answers.getByText("200").first()).toBeVisible();
  await expect(answers.getByText("429").first()).toBeVisible();
  await expect(answers.getByText("…")).toHaveCount(0);
  await expect(main.getByText("so the next one will get through")).toBeVisible();
  await main.getByRole("button", { name: "Send a request" }).click();
  await expect(main.getByText("Let through.")).toBeVisible();
  // It works in the background: the page's own request stays in the bar.
  await expect(address(page)).toHaveValue("/api/playground/products");
});

test.describe("the trip assistant", () => {
  test("suggests trips from its list, and refuses to invent one", async ({ page }) => {
    await page.goto("/projects/ai-tour-assistant");
    const main = page.getByRole("main");
    await main.getByRole("button", { name: "Somewhere calm by the sea, not too expensive" }).click();
    await expect(main.getByText("These trips on my list fit, best match first.")).toBeVisible();
    await expect(main.getByRole("heading", { name: "Roman ruins by the sea" })).toBeVisible();
    await expect(main.getByText("Not by the sea").first()).toBeVisible();

    await main.getByLabel("What kind of trip?").fill("a beach in Dubai");
    await main.getByRole("button", { name: "Ask", exact: true }).click();
    await expect(main.getByText("No trip on my list fits that, and I won't invent one.")).toBeVisible();
    await expect(main.getByRole("heading", { name: "Roman ruins by the sea" })).toBeHidden();
    await expect(main.getByText("Doesn't include “Dubai”")).toHaveCount(8);
    // It works in the background: the page's own request stays in the bar.
    await expect(address(page)).toHaveValue("/api/projects/ai-tour-assistant");
  });

  test("answers in Arabic, and is one click from the home page", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Or ask an assistant that refuses to make things up" }).click();
    await expect(page).toHaveURL(/\/playground#assistant$/);
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { name: "Ask for a trip" })).toBeInViewport();
    await main.getByRole("button", { name: "رحلة إلى الصحراء مع العائلة" }).click();
    await expect(main.locator('[lang="ar"]')).toBeVisible();
    await expect(main.getByRole("heading", { name: "Under the dunes" })).toBeVisible();
  });
});

test.describe("the technical panel", () => {
  const panel = (page: Page) => page.getByRole("complementary", { name: "Technical details" });
  const toggle = (page: Page) => page.getByRole("button", { name: "Technical details", exact: true });

  test("stays closed until asked for, then remembers", async ({ page }) => {
    await page.goto("/skills");
    await expect(response(page)).toContainText("200");
    await expect(panel(page)).toBeHidden();
    await toggle(page).click();
    await expect(panel(page)).toContainText("The server answered");
    await page.reload();
    await expect(panel(page)).toBeVisible();
    await panel(page).getByRole("button", { name: "Hide technical details" }).click();
    await expect(panel(page)).toBeHidden();
    await expect(toggle(page)).toBeFocused();
    await page.reload();
    await expect(response(page)).toContainText("200");
    await expect(panel(page)).toBeHidden();
  });

  test("sums up a project, and explains the request on demand", async ({ page }) => {
    await page.goto("/projects/pharmaflow");
    await toggle(page).click();
    await expect(panel(page).getByRole("tab", { name: "Project" })).toHaveAttribute("aria-selected", "true");
    await expect(panel(page).getByRole("link", { name: "Live site" })).toHaveAttribute("href", /pharmacy/);
    await panel(page).getByRole("tab", { name: "Explain" }).click();
    await expect(panel(page)).toContainText("The server answered");
    await panel(page).getByRole("tab", { name: "Project" }).click();
    await panel(page).getByRole("link", { name: "MongoDB" }).click();
    await expect(page).toHaveURL(/stack=MongoDB/);
    // Other pages have no project to sum up.
    await expect(panel(page).getByRole("tab", { name: "Project" })).toBeHidden();
    await expect(panel(page)).toContainText("The server answered");
  });

  test("suggests what to try next", async ({ page }) => {
    await page.goto("/");
    await toggle(page).click();
    await panel(page).getByRole("button", { name: /Try something you aren't allowed to do/ }).click();
    await expect(response(page)).toContainText("403");
    await panel(page).getByRole("button", { name: /Ask for something that doesn't exist/ }).click();
    await expect(response(page)).toContainText("404");
    await page.getByRole("button", { name: "Back to the page" }).click();
    await expect(title(page, /Full-stack systems/)).toBeVisible();
  });
});

test("on a phone, the bars leave room for the page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/about");
  const main = (await page.getByRole("main").boundingBox())!;
  expect(main.y).toBeLessThan(145);
  // Only the top bar stays while scrolling.
  await uncovered(page);
  await page.mouse.wheel(0, 900);
  await expect(bar(page)).not.toBeInViewport();
  await expect(page.getByRole("button", { name: "Open menu" })).toBeInViewport();
});

test("leadership numbers count up to their real value", async ({ page }) => {
  await page.goto("/about");
  const card = page.getByRole("listitem").filter({ hasText: "as president" });
  await card.scrollIntoViewIfNeeded();
  await expect(card.getByText("1,000+").last()).toBeVisible();
  await expect(card).toHaveText(/^1,000\+1,000\+members/);
});

test("the star under the mouse lights up, then fades once it leaves", async ({ page }) => {
  await page.goto("/services");
  await expect(response(page)).toContainText("200");
  await uncovered(page);
  const box = (await page.locator(".tiles-page").boundingBox())!;
  const spark = page.locator(".tile-spark");
  await page.mouse.move(box.x + box.width - 150, box.y + 60);
  await expect(page.locator(".tile-spark-on")).toHaveCount(1);
  await expect(page.locator(".tile-wake-on")).toHaveCount(1);
  await page.mouse.move(5, 5);
  await expect(page.locator(".tile-wake-on")).toHaveCount(0);
  await expect(spark).toHaveCount(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.move(box.x + box.width - 150, box.y + 60);
  await page.waitForTimeout(100);
  await expect(spark).toHaveCount(0);
});

test("a project card answers when it is pointed at", async ({ page }) => {
  await page.goto("/projects");
  const card = page.getByRole("main").getByRole("link", { name: /PharmaFlow/ }).first();
  const answer = card.locator(".answers-ok");
  await expect(answer).toHaveCSS("opacity", "0");
  await uncovered(page);
  await card.hover();
  await expect(answer).toHaveCSS("opacity", "1");
  await page.mouse.move(5, 5);
  await expect(answer).toHaveCSS("opacity", "0");
});

test("each request that succeeds lights a star in the tiles", async ({ page }) => {
  const stars = page.locator(".tiles-page > svg:first-child > g");
  await page.goto("/about");
  await expect(stars).toHaveCount(1);
  await requests(page).getByRole("link", { name: "Skills" }).click();
  await expect(title(page, /Skills/)).toBeVisible();
  await expect(stars).toHaveCount(2);
  await expect(page.locator(".star-lit")).toHaveCount(1);
  // A refused request doesn't light one; the next good one does.
  await address(page).fill("/api/nothing-here");
  await address(page).press("Enter");
  await expect(response(page)).toContainText("404");
  await expect(stars).toHaveCount(2);
  await requests(page).getByRole("link", { name: "Experience" }).click();
  await expect(stars).toHaveCount(3);
});

test("a slow answer can't replace a newer one", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/api/skills", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/skills");
  await requests(page).getByRole("link", { name: "About" }).click();
  await expect(title(page, "About me")).toBeVisible();
  await expect(response(page)).toContainText("200");
  const late = page.waitForResponse("**/api/skills");
  release();
  await (await late).finished();
  await page.waitForTimeout(200);
  await page.getByRole("button", { name: "JSON" }).click();
  await expect(page.getByRole("main").getByText('"location"')).toBeVisible();
});

test("a half-written message survives a look at the JSON", async ({ page }) => {
  await page.goto("/contact");
  await message(page).fill("Hello");
  await page.getByRole("button", { name: "JSON" }).click();
  await expect(message(page)).toBeHidden();
  await page.getByRole("button", { name: "Page", exact: true }).click();
  await expect(message(page)).toHaveValue("Hello");
});

test("pages open as tabs, and closing one returns to its neighbour", async ({ page }) => {
  await page.goto("/");
  await requests(page).getByRole("link", { name: "Skills" }).click();
  await expect(title(page, /Skills/)).toBeVisible();
  await requests(page).getByRole("link", { name: "Khatma" }).click();
  await expect(title(page, "Khatma")).toBeVisible();
  const tabs = page.getByRole("list", { name: "Open tabs" });
  await expect(tabs.getByRole("link")).toHaveCount(3);
  await tabs.getByRole("button", { name: "Close Khatma" }).click();
  await expect(title(page, /Skills/)).toBeVisible();
  await expect(tabs.getByRole("link")).toHaveCount(2);
});

test.describe("links from the previous version of the site", () => {
  for (const [hash, path] of [
    ["#GET:/api/projects/2", "/projects/khatma"],
    ["#GET:/api/projects/7", "/projects/hamsynet"],
    ["#GET:/api/about", "/about"],
    ["#POST:/api/contact", "/contact"],
    ["#GET:/api/projects?stack=Prisma", "/projects?stack=Prisma"],
  ] as const) {
    test(`${hash} opens ${path}`, async ({ page, baseURL }) => {
      await page.goto(`/${hash}`);
      await expect(page).toHaveURL(baseURL + path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    });
  }
});

test("the request bar sends any request, and the sidebar keeps the hidden ones", async ({ page }) => {
  await page.goto("/about");
  await expect(response(page)).toContainText("200");
  await expect(requests(page).getByText("Not found yet")).toHaveCount(3);

  await address(page).fill("/api/coffee");
  await address(page).press("Enter");
  await expect(page.getByRole("main").getByText(/I can brew/)).toBeVisible();
  await expect(page.getByText("Hidden route found")).toBeVisible();
  await expect(requests(page).getByRole("button", { name: "GET /api/coffee" })).toBeVisible();
  await expect(requests(page).getByText("Not found yet")).toHaveCount(2);
  await page.getByRole("button", { name: "Technical details", exact: true }).click();
  await page.getByRole("tab", { name: "Headers" }).click();
  await expect(page.getByRole("tabpanel")).toContainText("content-type");

  await page.getByRole("button", { name: "Back to the page" }).click();
  await expect(title(page, "About me")).toBeVisible();

  // A request that has a page opens it.
  await address(page).fill("api/services");
  await address(page).press("Enter");
  await expect(page).toHaveURL(/\/services$/);
  await page.reload();
  await expect(requests(page).getByText("Not found yet")).toHaveCount(2);
});

test("sending an empty contact form points at the first missing field", async ({ page }) => {
  await page.goto("/contact");
  await expect(response(page)).toContainText("Ready to send");
  await bar(page).getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("textbox", { name: "Your name" })).toBeFocused();
});

test.describe("projects", () => {
  test("a skill opens the projects that use it", async ({ page }) => {
    await page.goto("/skills");
    await page.getByRole("button", { name: /^PostgreSQL/ }).click();
    await page.getByRole("link", { name: "See these projects" }).click();
    await expect(page).toHaveURL(/stack=PostgreSQL/);
    await expect(page.getByRole("status").filter({ hasText: "4 projects" })).toBeVisible();
    await expect(address(page)).toHaveValue("/api/projects?stack=PostgreSQL");
    const explored = page.getByRole("heading", { name: "Also explored" });
    await expect(explored).toBeHidden();
    await page.getByRole("button", { name: "Show all projects" }).click();
    await expect(explored).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: "9 projects" })).toBeVisible();
  });

  test("screenshots open full screen and follow the arrow keys", async ({ page }) => {
    await page.goto("/projects");
    await page.getByRole("main").getByRole("link", { name: /Khatma/ }).click();
    await expect(title(page, "Khatma")).toBeVisible();
    await page.getByRole("button", { name: "Enlarge picture" }).click();
    const viewer = page.getByRole("dialog");
    await expect(viewer).toContainText("Khatma home");
    await page.keyboard.press("ArrowRight");
    await expect(viewer).toContainText("Student: dashboard");
    await page.keyboard.press("Escape");
    await expect(viewer).toBeHidden();
  });

  test("a system map explains its parts and plays a real example", async ({ page }) => {
    await page.goto("/projects/hamsynet");
    const main = page.getByRole("main");
    await main.getByRole("button", { name: /^Permissions/ }).click();
    await expect(main.getByText("Asks two questions").filter({ visible: true })).toBeVisible();

    await main.getByRole("button", { name: "Follow it" }).click();
    await expect(main.getByRole("button", { name: /^Bureau lead/ })).toHaveAttribute("aria-pressed", "true");
    // It moves on by itself, then waits where it's paused.
    await expect(main.getByRole("button", { name: /^Arabic interface/ })).toHaveAttribute("aria-pressed", "true");
    await main.getByRole("button", { name: "Pause" }).click();
    await expect(main.getByRole("button", { name: "Follow it" })).toBeVisible();
    await main.getByRole("button", { name: /A worker sends them/ }).click();
    await expect(main.getByRole("button", { name: /^Workers/ })).toHaveAttribute("aria-pressed", "true");
  });

  test("on a phone, a map explains a part right where it was tapped", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/projects/pharmaflow");
    await uncovered(page);
    const identity = page.getByRole("main").getByRole("button", { name: /^Identity/ });
    await identity.click();
    const answer = page.getByText("Reads a signed cookie").filter({ visible: true });
    await expect(answer).toBeInViewport();
    await expect(answer).toHaveCount(1);
  });

  test("the agents' run can be stepped through", async ({ page }) => {
    await page.goto("/projects/refactoring-swarm");
    const main = page.getByRole("main");
    await expect(main.getByRole("img", { name: /^Illustration: the Auditor/ })).toBeVisible();
    await expect(main.getByText("1.94/10")).toBeVisible();
    await main.getByRole("button", { name: /^Step 6 of 6/ }).click();
    await expect(main.getByText("10/10")).toBeVisible();
    await expect(main.getByRole("heading", { name: "Gives a perfect score" })).toBeVisible();
  });
});

test("the theme follows the system until someone chooses, then stays", async ({ page }) => {
  const html = page.locator("html");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(html).toHaveClass(/dark/);
  await page.emulateMedia({ colorScheme: "light" });
  await expect(html).not.toHaveClass(/dark/);

  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(html).toHaveClass(/dark/);
  await page.reload();
  await expect(html).toHaveClass(/dark/);
});

for (const theme of ["light", "dark"] as const) {
  for (const path of PAGES) {
    test(`${path} is accessible in the ${theme} theme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(response(page)).toContainText(path === "/contact" ? "Ready" : "200");
      await page.getByRole("button", { name: "Technical details", exact: true }).click();
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
    });
  }
}

for (const width of [320, 390, 768, 1024, 1280]) {
  test(`every page fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    for (const path of PAGES) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(width);
      const box = (await bar(page).boundingBox())!;
      expect(box.x + box.width, path).toBeLessThanOrEqual(width);
    }
  });
}

test("the menu works on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("dialog").getByRole("link", { name: /Experience/ }).click();
  await expect(title(page, "Experience")).toBeVisible();
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("the web fonts are applied", async ({ page }) => {
  await page.goto("/");
  const family = (selector: string) =>
    page.locator(selector).first().evaluate((el) => getComputedStyle(el).fontFamily);
  expect(await family("body")).toMatch(/^"?Inter/);
  expect(await family("h1")).toMatch(/^"?Bricolage/);
  expect(await family(".mono")).toMatch(/^"?JetBrains Mono/);
});

test.describe("while the page loads", () => {
  /** Holds back the photos that match until told otherwise. */
  const hold = async (page: Page, files: RegExp) => {
    let release = () => {};
    const released = new Promise<void>((resolve) => (release = resolve));
    await page.route(files, async (route) => {
      await released;
      await route.continue();
    });
    return release;
  };
  const portrait = (page: Page) => page.getByRole("main").locator("[data-photo]").first();

  test("a loading screen counts fonts and photos, then opens", async ({ page }) => {
    const release = await hold(page, /\.woff2|portrait/);
    await page.goto("/", { waitUntil: "commit" });
    const screen = page.locator("#loading-screen");
    await expect(screen).toBeVisible();
    await expect(screen).toContainText("fonts 0/3");
    release();
    await expect(screen).toContainText("200 OK");
    await expect(screen).toContainText("fonts 3/3");
    await expect(screen).toBeHidden();
    await expect(portrait(page).locator(".photo-wait")).toBeHidden();
  });

  test("it opens without a photo that takes too long, which then loads in its place", async ({ page }) => {
    const release = await hold(page, /portrait/);
    await page.goto("/", { waitUntil: "commit" });
    const screen = page.locator("#loading-screen");
    await expect(screen).toContainText("206 Partial", { timeout: 8_000 });
    await expect(screen).toBeHidden();
    await expect(portrait(page)).toContainText("GET /portrait");
    await expect(portrait(page).getByText("loading")).toBeVisible();
    release();
    await expect(portrait(page)).toHaveAttribute("data-photo", "arrived");
    await expect(portrait(page).locator(".photo-wait")).toBeHidden();
  });

  test("a click opens it at once", async ({ page }) => {
    const release = await hold(page, /portrait/);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const screen = page.locator("#loading-screen");
    await screen.click();
    await expect(screen).toBeHidden({ timeout: 2_000 });
    release();
  });

  test("a photo that fails leaves its description in place of the star", async ({ page }) => {
    await page.route(/khatma-.*webp/, (route) => route.abort());
    await page.goto("/projects/khatma");
    await expect(portrait(page)).toHaveAttribute("data-photo", "ready");
    await expect(portrait(page).locator(".photo-wait")).toBeHidden();
  });
});

test("photos come in the size they are shown at, and a card's photo carries over to its page", async ({ page }) => {
  await page.goto("/projects");
  const card = page.getByRole("main").getByRole("link", { name: /Khatma/ });
  await expect(card.locator("img")).toHaveAttribute("src", "/screenshots/cards/khatma-landing.webp");
  await expect(card.locator("[data-photo]")).toHaveAttribute("data-photo", /ready|arrived/);

  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route("/screenshots/khatma-landing.webp", async (route) => {
    await released;
    await route.continue();
  });
  await card.click();
  const large = page.getByRole("button", { name: "Enlarge" }).locator("img");
  await expect(large).toHaveAttribute("src", "/screenshots/cards/khatma-landing.webp");
  await expect(large.locator("..").locator(".photo-wait")).toBeHidden();
  release();
  await expect(large).toHaveAttribute("src", "/screenshots/khatma-landing.webp");
  await expect(page.getByRole("button", { name: /^Show/ }).first().locator("img")).toHaveAttribute("src", /thumbs/);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the home page has real content and project links", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("DJEMAI Mohamed Erraid").first()).toBeVisible();
    await expect(page.locator("#loading-screen")).toBeHidden();
    await expect(page.locator(".photo-wait").first()).toBeHidden();
    await expect(page.getByRole("main").getByRole("link", { name: /Khatma/ })).toHaveAttribute("href", "/projects/khatma");
  });

  test("all projects are listed, and each has its story and metadata", async ({ page }) => {
    await page.goto("/projects");
    await expect(page.getByRole("main").getByRole("link", { name: /GET \/api\/projects\/\d/ })).toHaveCount(9);
    await expect(page.getByRole("heading", { name: "Also explored" })).toBeVisible();
    await page.goto("/projects/khatma");
    await expect(page).toHaveTitle(/^Khatma/);
    await expect(page.getByRole("heading", { name: "The problem" })).toBeVisible();
    await expect(page.getByText("A teacher hears a recitation sent from home")).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/projects\/khatma$/);
  });
});

test("robots.txt and every page's social image are served", async ({ request }) => {
  expect(await (await request.get("/robots.txt")).text()).toContain(".app/sitemap.xml");
  for (const path of PAGES) {
    const html = await (await request.get(path)).text();
    const url = html.match(/property="og:image" content="([^"]+)"/)?.[1];
    expect(url, path).toBeTruthy();
    const image = await request.get(new URL(url!).pathname);
    expect(image.headers()["content-type"], path).toBe("image/png");
    expect((await image.body()).length, path).toBeGreaterThan(5_000);
  }
});

test("browsers keep the photos between visits, but not the pages", async ({ request }) => {
  const cache = async (path: string) => {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    return response.headers()["cache-control"];
  };
  for (const photo of ["/avatar-108.webp", "/portrait-840.webp", "/smile.webp", "/screenshots/khatma-landing.webp", "/screenshots/cards/khatma-landing.webp"]) {
    expect(await cache(photo), photo).toContain("max-age=604800, stale-while-revalidate");
  }
  for (const page of ["/", "/projects/khatma"]) expect(await cache(page), page).not.toContain("max-age=604800");
});

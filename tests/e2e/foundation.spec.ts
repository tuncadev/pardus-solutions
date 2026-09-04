import { expect, test } from "@playwright/test";

const routes = [
  { path: "/en", page: "home", title: "Who am I?" },
  { path: "/en/work", page: "work", title: "Projects" },
  { path: "/en/capabilities", page: "capabilities", title: "Capabilities" },
  { path: "/en/approach", page: "approach", title: "Approach" },
  { path: "/en/independent-work", page: "independent-work", title: "Independent Work" },
  { path: "/en/insights", page: "insights", title: "Insights" },
  { path: "/en/about", page: "about", title: "About" },
  { path: "/en/contact", page: "contact", title: "Contact" },
] as const;

test("renders the direct technical-fieldbook shell without browser or OS simulation", async ({
  page,
}) => {
  await page.goto("/en");

  await expect(page.locator("[data-portfolio-header]")).toBeVisible();
  await expect(page.getByRole("link", { name: "PARRDUS-SOLUTIONS" })).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Portfolio pages" }).getByRole("link"),
  ).toHaveCount(8);
  await expect(page.getByRole("heading", { level: 1, name: "Who am I?" })).toBeVisible();
  await expect(page.locator("[data-page-masthead]")).toContainText("01 / 08");
  await expect(page.locator("[data-portfolio-content]")).toBeVisible();

  await expect(page.locator("[data-browser-chrome]")).toHaveCount(0);
  await expect(page.locator("[data-finder-window]")).toHaveCount(0);
  await expect(page.locator("[data-system-desktop]")).toHaveCount(0);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("keeps every portfolio route direct, substantive, and correctly marked", async ({ page }) => {
  for (const route of routes) {
    await page.goto(route.path);
    await expect(page.getByRole("main")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1, name: route.title })).toBeVisible();
    await expect(page.locator(`[data-portfolio-navigation-link="${route.page}"]`)).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(
      page.locator("[data-portfolio-content]").getByRole("heading", { level: 2 }).first(),
    ).toBeVisible();
  }
});

test("navigates through the numbered index without retaining obsolete hash state", async ({
  page,
}) => {
  await page.goto("/en");
  const navigation = page.getByRole("navigation", { name: "Portfolio pages" });

  await navigation.getByRole("link", { name: "Projects" }).click();
  await expect(page).toHaveURL(/\/en\/work$/);
  await expect(page.getByRole("heading", { level: 1, name: "Projects" })).toBeVisible();
  await expect(page.locator('[data-portfolio-navigation-link="work"]')).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("supports the homepage story controls and keyboard navigation", async ({ page }) => {
  await page.goto("/en");
  const story = page.getByRole("region", { name: "My programming story" });

  await expect(story).toContainText("Part 1 / 3");
  await story.getByRole("button", { name: "Continue reading" }).click();
  await expect(story).toContainText("Part 2 / 3");
  await story.press("End");
  await expect(story).toContainText("Part 3 / 3");
  await story.getByRole("button", { name: "Read from the beginning" }).click();
  await expect(story).toContainText("Part 1 / 3");
});

test("keeps the Selected Work category and carousel controls functional", async ({ page }) => {
  await page.goto("/en/work");
  const tabs = page.getByRole("tablist", { name: "Project categories" });
  const carousel = page.getByRole("region", { name: "Selected case studies" });

  await expect(tabs.getByRole("tab")).toHaveCount(4);
  await expect(tabs.getByRole("tab", { name: /All/ })).toHaveAttribute("aria-selected", "true");
  await expect(carousel).toHaveAttribute(
    "data-visible-case-count",
    test.info().project.name.startsWith("desktop") ? "2" : "1",
  );

  await page.getByRole("button", { name: "Next case study" }).click();
  await expect(page.locator("[data-case-study-track]").filter({ visible: true })).not.toHaveCSS(
    "transform",
    "none",
  );

  await tabs.getByRole("tab", { name: /AI/ }).click();
  await expect(tabs.getByRole("tab", { name: /AI/ })).toHaveAttribute("aria-selected", "true");
});

test("switches and persists every palette without changing the page structure", async ({
  page,
}) => {
  await page.goto("/en/capabilities");
  const labels = ["Night", "Atelier", "Paper", "Amber", "Slate"] as const;

  for (const label of labels) {
    await page.getByRole("button", { name: `Use ${label} palette` }).click();
    await expect(page.getByRole("button", { name: `Use ${label} palette` })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }

  await expect(page.locator("html")).toHaveAttribute("data-palette", "slate");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-palette", "slate");
  await expect(page.getByRole("heading", { level: 1, name: "Capabilities" })).toBeVisible();
});

test("switches locale while retaining the current route", async ({ page }) => {
  await page.goto("/en/work");
  await page.locator('[data-locale-flag="uk"]').locator("..").click();

  await expect(page).toHaveURL(/\/uk\/work$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
  await expect(page.getByRole("heading", { level: 1, name: "Проєкти" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Сторінки портфоліо" })).toBeVisible();
});

test("exposes the skip link and moves keyboard focus to main content", async ({ page }) => {
  await page.goto("/en");
  await page.keyboard.press("Tab");

  const skipLink = page.getByRole("link", { name: "Skip to content" });
  await expect(skipLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});

test("keeps the numbered index usable on a 320px viewport without document overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/en");

  const navigation = page.getByRole("navigation", { name: "Portfolio pages" });
  const dimensions = await navigation.evaluate((element) => ({
    clientWidth: element.clientWidth,
    scrollWidth: element.scrollWidth,
  }));
  const documentOverflows = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );

  expect(dimensions.scrollWidth).toBeGreaterThan(dimensions.clientWidth);
  expect(documentOverflows).toBe(false);
  await expect(navigation.getByRole("link", { name: "Contact" })).toBeAttached();
});

test("respects reduced-motion preferences", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/work");

  const transitionDuration = await page
    .locator("[data-case-study-track]")
    .filter({ visible: true })
    .evaluate((element) => getComputedStyle(element).transitionDuration);

  expect(["0s", "0.00001s", "1e-05s"]).toContain(transitionDuration);
});

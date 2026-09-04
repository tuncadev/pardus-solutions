import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const paletteLabels = ["Night", "Atelier", "Paper", "Amber", "Slate"] as const;
const workspaceRoutes = [
  "/en",
  "/en/work",
  "/en/capabilities",
  "/en/approach",
  "/en/independent-work",
  "/en/insights",
  "/en/about",
  "/en/contact",
] as const;

test.beforeEach(async ({ page }, testInfo) => {
  if (!testInfo.title.toLowerCase().includes("welcome")) {
    await page.addInitScript(() => {
      window.localStorage.setItem("pardus.system-welcome-v1", "complete");
    });
  }
});

test("has no automatically detectable first-visit welcome violations", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await expect(page.getByRole("dialog")).toBeVisible();

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();

  expect(results.violations).toEqual([]);
});

test("has no automatically detectable accessibility violations in any palette", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");

  for (const palette of paletteLabels) {
    await page.getByRole("button", { name: `Use ${palette} palette` }).click();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();

    expect(results.violations, `${palette} palette violations`).toEqual([]);
  }
});

test("hides decorative brand imagery in forced colors", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/en");

  await expect(page.getByRole("link", { name: "PARRDUS-SOLUTIONS" })).toBeVisible();
  await expect(page.locator(".brand-header-mark")).toBeHidden();
  await expect(page.locator(".brand-watermark")).toBeHidden();
});

test("has no automatically detectable mobile Apple-workspace violations", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();

  expect(results.violations).toEqual([]);
});

test("has no automatically detectable mobile Ubuntu-workspace violations", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await page.getByRole("button", { name: "Use Ubuntu interface style" }).click();

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();

  expect(results.violations).toEqual([]);
});

test("has no automatically detectable mobile Windows-workspace violations", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await page.getByRole("button", { name: "Use Windows 11 interface style" }).click();

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();

  expect(results.violations).toEqual([]);
});

test("exposes one main landmark on every workspace route", async ({ page }) => {
  for (const route of workspaceRoutes) {
    await page.goto(route);
    await expect(page.getByRole("main")).toHaveCount(1);

    const results = await new AxeBuilder({ page })
      .withRules(["landmark-one-main", "landmark-unique"])
      .analyze();

    expect(results.violations, `${route} landmark violations`).toEqual([]);
  }
});

test("has no automatically detectable violations on secondary workspace routes", async ({
  page,
}) => {
  for (const route of workspaceRoutes.slice(1)) {
    await page.goto(route);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();

    expect(results.violations, `${route} violations`).toEqual([]);
  }
});

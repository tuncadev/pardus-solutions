import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = [
  "/en",
  "/en/work",
  "/en/capabilities",
  "/en/approach",
  "/en/independent-work",
  "/en/insights",
  "/en/about",
  "/en/contact",
] as const;

const paletteLabels = ["Night", "Atelier", "Paper", "Amber", "Slate"] as const;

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

test("has one accessible main landmark and no violations on every route", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });

  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator("html")).toHaveAttribute("data-workspace-hydrated", "ready");
    await expect(page.getByRole("main")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    const sidebarLinks = page.locator("[data-finder-sidebar] a");
    await expect(sidebarLinks).toHaveCount(8);
    await expect(sidebarLinks.last()).not.toHaveText("");

    if (route === "/en") {
      await expect(page.getByRole("button", { name: "Continue reading" })).toBeAttached();
    } else if (route === "/en/work") {
      await expect(page.getByRole("button", { name: "Next case study" })).toBeAttached();
    }

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();

    expect(results.violations, `${route} violations`).toEqual([]);
  }
});

test("has no violations in Ubuntu and Windows folder styles", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");

  for (const style of ["Ubuntu", "Windows 11"] as const) {
    await page.getByRole("button", { name: `Use ${style} interface style` }).click();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();

    expect(results.violations, `${style} violations`).toEqual([]);
  }
});

test("has no violations at the minimum mobile width", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();

  expect(results.violations).toEqual([]);
});

test("hides decorative brand imagery in forced colors", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/en");

  await expect(page.getByRole("link", { name: "PARRDUS-SOLUTIONS" })).toBeVisible();
  await expect(page.locator(".brand-header-mark")).toBeHidden();
  await expect(page.locator(".brand-watermark")).toBeHidden();
});

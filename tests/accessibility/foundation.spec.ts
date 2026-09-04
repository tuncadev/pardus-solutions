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
    await expect(page.getByRole("main")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();

    expect(results.violations, `${route} violations`).toEqual([]);
  }
});

test("has no automatically detectable violations at the minimum mobile width", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();

  expect(results.violations).toEqual([]);
});

test("hides decorative brand imagery and the fieldbook grid in forced colors", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/en");

  await expect(page.getByRole("link", { name: "PARRDUS-SOLUTIONS" })).toBeVisible();
  await expect(page.locator(".brand-header-mark")).toBeHidden();
  await expect(page.locator(".brand-watermark")).toBeHidden();
  await expect(page.locator(".portfolio-canvas")).toHaveCSS("background-image", "none");
});

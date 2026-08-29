import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const paletteLabels = ["Night", "Atelier", "Paper", "Amber", "Slate"] as const;
const workspaceRoutes = [
  "/en",
  "/en/work",
  "/en/notes",
  "/en/about",
  "/en/ideas",
  "/en/blog",
  "/en/contact",
  "/en/playground",
] as const;

test("has no automatically detectable accessibility violations in any palette", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");

  for (const palette of paletteLabels) {
    await page.getByRole("button", { name: `Use ${palette} palette` }).click();
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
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

test("has no automatically detectable violations with the mobile menu open", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await page.locator("[data-mobile-workspace-trigger]").click();

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();

  expect(results.violations).toEqual([]);
});

test("exposes one unique banner landmark", async ({ page }) => {
  for (const route of workspaceRoutes) {
    await page.goto(route);

    await expect(page.getByRole("banner")).toHaveCount(1);

    const results = await new AxeBuilder({ page })
      .withRules(["landmark-no-duplicate-banner", "landmark-unique"])
      .analyze();

    expect(results.violations, `${route} landmark violations`).toEqual([]);
  }
});

test("has no automatically detectable violations on the empty workspace routes", async ({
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

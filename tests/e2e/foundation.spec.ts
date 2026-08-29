import { expect, test } from "@playwright/test";

test("renders the approved System Atelier shell", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle(/PARRDUS-SOLUTIONS/);
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "System Atelier" })).toBeVisible();
  await expect(page.getByText("PARRDUS-SOLUTIONS · Systems portfolio")).toBeVisible();
  await expect(page.getByText(/enterprise WordPress platforms/)).toBeVisible();
  await expect(page.getByRole("link", { name: "PARRDUS-SOLUTIONS" })).toBeVisible();
  await expect(page.getByRole("banner")).toHaveCount(1);
  await expect(page.locator(".brand-watermark")).toHaveCount(1);
  await expect(page.getByRole("group", { name: "Workspace files" })).toContainText("home.tsx");
  await expect(page.getByRole("group", { name: "Color theme" })).toBeVisible();
  await expect(page.getByRole("group", { name: "Color theme" })).toHaveCount(1);
  await expect(page.locator("body")).not.toHaveCSS("overflow-x", "scroll");
});

test("switches and persists the selected palette", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  await expect(page.locator("html")).toHaveAttribute("data-palette", "atelier");
  await page.getByRole("button", { name: "Use Amber palette" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-palette", "amber");

  await page.reload();

  await expect(page.locator("html")).toHaveAttribute("data-palette", "amber");
  await expect(page.getByRole("button", { name: "Use Amber palette" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("uses the requested logo source for dark and light palettes", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  await expect(page.locator(".brand-header-mark")).toHaveCSS(
    "background-image",
    /logo-light\.webp/,
  );

  await page.getByRole("button", { name: "Use Paper palette" }).click();

  await expect(page.locator(".brand-header-mark")).toHaveCSS("background-image", /logo-dark\.webp/);
});

test("keeps the shell and palette targets usable at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");

  const dimensions = await page.getByRole("button", { name: /palette$/ }).evaluateAll((buttons) =>
    buttons.map((button) => {
      const bounds = button.getBoundingClientRect();
      return { width: bounds.width, height: bounds.height };
    }),
  );
  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  const workspaceStripOverflows = await page
    .getByRole("group", { name: "Workspace files" })
    .evaluate(
      (workspaceFiles) =>
        (workspaceFiles.parentElement?.scrollWidth ?? 0) >
        (workspaceFiles.parentElement?.clientWidth ?? 0),
    );

  expect(dimensions.every(({ width, height }) => width >= 44 && height >= 44)).toBe(true);
  expect(hasOverflow).toBe(false);
  expect(workspaceStripOverflows).toBe(false);
});

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("protects the studio and presents an accessible login", async ({ page }, testInfo) => {
  await page.goto("/studio");

  await expect(page).toHaveURL(/\/studio\/login$/);
  await expect(page.getByRole("heading", { name: "Sign in to the studio" })).toBeVisible();
  await expect(page.getByLabel("Password")).toHaveAttribute("type", "password");

  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Username")).toBeFocused();

  await page.getByLabel("Username").fill(`unknown-${testInfo.project.name}-${crypto.randomUUID()}`);
  await page.getByLabel("Password").fill("wrong-password");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page.getByText("The username or password is incorrect.")).toBeVisible();
  await expect(page).toHaveURL(/\/studio\/login$/);

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

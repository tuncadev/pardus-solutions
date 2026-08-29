import { expect, test } from "@playwright/test";

test("stays within the foundation navigation and layout-shift budgets", async ({ page }) => {
  await page.addInitScript(() => {
    window.__layoutShiftScore = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { hadRecentInput?: boolean; value?: number };
        if (!shift.hadRecentInput) window.__layoutShiftScore += shift.value ?? 0;
      }
    }).observe({ type: "layout-shift", buffered: true });
  });

  const startedAt = Date.now();
  await page.goto("/en", { waitUntil: "networkidle" });
  const navigationDuration = Date.now() - startedAt;
  const layoutShiftScore = await page.evaluate(() => window.__layoutShiftScore);

  expect(navigationDuration).toBeLessThan(5_000);
  expect(layoutShiftScore).toBeLessThan(0.1);
});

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

test.beforeEach(async ({ page }, testInfo) => {
  if (!testInfo.title.toLowerCase().includes("welcome")) {
    await page.addInitScript(() => {
      window.localStorage.setItem("pardus.system-welcome-v1", "complete");
    });
  }
});

test("renders the folder workspace with no simulated browser", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/en");

  const main = page.getByRole("main");
  const dock = page.getByRole("navigation", { name: "Apple Dock" });

  await expect(main).toHaveClass(/desktop-workspace/);
  await expect(page.locator("[data-system-desktop]")).toBeVisible();
  await expect(page.locator("[data-workspace-toolbar]")).toBeVisible();
  await expect(page.locator("[data-finder-window]")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Page menu" }).getByRole("link")).toHaveCount(
    8,
  );
  await expect(dock.locator("[data-ubuntu-launcher-shortcut]")).toHaveCount(8);
  await expect(dock.locator('[data-ubuntu-launcher-shortcut="home"]')).toHaveAttribute(
    "aria-current",
    "page",
  );

  await expect(page.locator("[data-browser-chrome]")).toHaveCount(0);
  await expect(page.locator("[data-browser-tab-strip]")).toHaveCount(0);
  await expect(page.locator("[data-safari-dock-button]")).toHaveCount(0);
  await expect(page.getByText("pardus.solutions")).toHaveCount(0);
});

test("keeps every portfolio route inside the active folder window", async ({ page }) => {
  for (const route of routes) {
    await page.goto(route.path);
    await expect(page.locator("html")).toHaveAttribute("data-workspace-hydrated", "ready");
    await expect(page.getByRole("main")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1, name: route.title })).toHaveCount(1);
    await expect(page.locator("[data-finder-window]")).toBeVisible();
    await expect(page.locator(`[data-ubuntu-launcher-shortcut="${route.page}"]`)).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page.locator('[data-finder-sidebar] a[aria-current="page"]')).toContainText(
      route.title,
    );
  }
});

test("navigates directly with folder shortcuts", async ({ page }) => {
  await page.goto("/en");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await page.locator('[data-ubuntu-launcher-shortcut="work"]').click();

  await expect(page).toHaveURL(/\/en\/work$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.getByRole("heading", { level: 1, name: "Projects" })).toHaveCount(1);
  await expect(page.locator('[data-ubuntu-launcher-shortcut="work"]')).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("closes a folder and reopens it from the macOS Finder menu", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");

  const dock = page.getByRole("navigation", { name: "Apple Dock" });
  const finder = page.locator("[data-finder-window]");

  await page.getByRole("button", { name: "Close Who am I?" }).click();
  await expect(finder).toBeHidden();
  await expect(dock.locator("[data-ubuntu-launcher-shortcut]")).toHaveCount(7);
  await expect(dock.locator('[data-ubuntu-launcher-shortcut="home"]')).toHaveCount(0);

  const openFolders = dock.getByRole("button", { name: "Open workspace folders" });
  await expect(openFolders.locator("[data-workspace-search-icon]")).toBeVisible();
  await openFolders.click();
  const appleFolderMenu = page.locator("#workspace-folder-menu");
  const appleTriggerBox = await openFolders.boundingBox();
  const appleMenuBox = await appleFolderMenu.boundingBox();

  expect(appleTriggerBox).not.toBeNull();
  expect(appleMenuBox).not.toBeNull();
  await expect(appleFolderMenu).toHaveAttribute("data-folder-menu-placement", "above");
  expect(appleMenuBox!.y + appleMenuBox!.height).toBeLessThan(appleTriggerBox!.y);
  const viewportMargin = 12;
  const preferredMenuLeft =
    appleTriggerBox!.x + appleTriggerBox!.width / 2 - appleMenuBox!.width / 2;
  const expectedMenuLeft = Math.round(
    Math.min(
      Math.max(preferredMenuLeft, viewportMargin),
      Math.max(viewportMargin, page.viewportSize()!.width - appleMenuBox!.width - viewportMargin),
    ),
  );

  expect(appleMenuBox!.x).toBe(expectedMenuLeft);
  await expect(page.getByRole("link", { name: "Open Who am I?" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(openFolders).toBeFocused();
  await expect(page.locator("#workspace-folder-menu")).toBeHidden();
  await openFolders.click();
  await page.getByRole("link", { name: "Open Who am I?" }).click();
  await expect(finder).toBeVisible();
  await expect(dock.locator("[data-ubuntu-launcher-shortcut]")).toHaveCount(8);
  await expect(dock.locator('[data-ubuntu-launcher-shortcut="home"]')).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("reopens closed folders from Ubuntu Applications and Windows Start", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");

  await page.getByRole("button", { name: "Use Ubuntu interface style" }).click();
  await page.getByRole("button", { name: "Close Who am I?" }).click();
  const ubuntuApplications = page.getByRole("button", { name: "Open workspace folders" });
  await ubuntuApplications.click();
  const ubuntuFolderMenu = page.locator("#workspace-folder-menu");
  const ubuntuTriggerBox = await ubuntuApplications.boundingBox();
  const ubuntuMenuBox = await ubuntuFolderMenu.boundingBox();
  const ubuntuOpensBesideTrigger = page.viewportSize()!.width >= 768;

  expect(ubuntuTriggerBox).not.toBeNull();
  expect(ubuntuMenuBox).not.toBeNull();
  await expect(ubuntuFolderMenu).toHaveAttribute(
    "data-folder-menu-placement",
    ubuntuOpensBesideTrigger ? "right" : "above",
  );

  if (ubuntuOpensBesideTrigger) {
    expect(ubuntuMenuBox!.x).toBeGreaterThan(ubuntuTriggerBox!.x + ubuntuTriggerBox!.width);
    const expectedMenuBottom = Math.min(
      ubuntuTriggerBox!.y + ubuntuTriggerBox!.height,
      page.viewportSize()!.height - 12,
    );
    expect(
      Math.abs(ubuntuMenuBox!.y + ubuntuMenuBox!.height - expectedMenuBottom),
    ).toBeLessThanOrEqual(1);
    expect(ubuntuTriggerBox!.y).toBeGreaterThan(page.viewportSize()!.height * 0.75);
    const ubuntuApplicationsIcon = await ubuntuApplications
      .locator("[data-ubuntu-folder-menu-icon]")
      .evaluate((element) => ({
        radius: Number.parseFloat(window.getComputedStyle(element).borderRadius),
        width: element.getBoundingClientRect().width,
      }));
    expect(ubuntuApplicationsIcon.radius).toBeGreaterThanOrEqual(ubuntuApplicationsIcon.width / 2);
    await expect(
      page.locator('[data-ubuntu-launcher-shortcut="independent-work"] > :last-child'),
    ).toBeVisible();
  } else {
    expect(ubuntuMenuBox!.y + ubuntuMenuBox!.height).toBeLessThan(ubuntuTriggerBox!.y);
  }

  await page.getByRole("link", { name: "Open Who am I?" }).click();
  await expect(page.locator("[data-finder-window]")).toBeVisible();

  await page.getByRole("button", { name: "Use Windows 11 interface style" }).click();
  await page.getByRole("button", { name: "Close Who am I?" }).click();
  const windowsStart = page.getByRole("button", { name: "Open Start" });
  await windowsStart.click();
  const windowsFolderMenu = page.locator("#workspace-folder-menu");
  await expect(windowsFolderMenu).toHaveAttribute("data-folder-menu-placement", "above");
  await expect
    .poll(async () => {
      const windowsTriggerBox = await windowsStart.boundingBox();
      const windowsMenuBox = await windowsFolderMenu.boundingBox();

      if (!windowsTriggerBox || !windowsMenuBox) return false;

      return windowsMenuBox.y + windowsMenuBox.height < windowsTriggerBox.y;
    })
    .toBe(true);
  await page.getByRole("link", { name: "Open Who am I?" }).click();
  await expect(page.locator("[data-finder-window]")).toBeVisible();
});

test("switches among Apple, Ubuntu, and Windows folder styles", async ({ page }) => {
  await page.goto("/en");

  await expect(page.getByRole("navigation", { name: "Apple Dock" })).toBeVisible();
  await expect(page.locator("[data-apple-files-title]")).toBeVisible();

  await page.getByRole("button", { name: "Use Ubuntu interface style" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-system-theme", "ubuntu");
  await expect(page.getByRole("navigation", { name: "Ubuntu launcher" })).toBeVisible();
  await expect(page.locator("[data-ubuntu-top-panel]")).toContainText("Files");
  await expect(page.locator("[data-ubuntu-files-title]")).toBeVisible();

  await page.getByRole("button", { name: "Use Windows 11 interface style" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-system-theme", "windows");
  await expect(page.getByRole("navigation", { name: "Windows taskbar" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open Start" })).toBeVisible();
  await expect(page.locator("[data-windows-explorer-title]")).toBeVisible();

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-system-theme", "windows");
});

test("maximizes the active folder below a flush toolbar and restores it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");

  const desktop = page.locator("[data-system-desktop]");
  const toolbar = page.locator("[data-workspace-toolbar]");
  const finder = page.locator("[data-finder-window]");
  const dock = page.getByRole("navigation", { name: "Apple Dock" });
  const maximize = page.getByRole("button", { name: "Maximize Who am I?" });

  await maximize.click();

  await expect(desktop).toHaveAttribute("data-window-maximized", "true");
  await expect(finder).toHaveAttribute("data-finder-window-maximized", "true");
  await expect(dock).toBeHidden();
  const restore = page.getByRole("button", { name: "Restore Who am I? window size" });
  await expect(restore).toBeFocused();

  const toolbarBox = await toolbar.boundingBox();
  const finderBox = await finder.boundingBox();
  const viewport = page.viewportSize()!;

  expect(toolbarBox).not.toBeNull();
  expect(finderBox).not.toBeNull();
  expect(Math.abs(toolbarBox!.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(toolbarBox!.y)).toBeLessThanOrEqual(1);
  expect(Math.abs(toolbarBox!.width - viewport.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(finderBox!.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(finderBox!.y - (toolbarBox!.y + toolbarBox!.height))).toBeLessThanOrEqual(1);
  expect(Math.abs(finderBox!.width - viewport.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(finderBox!.y + finderBox!.height - viewport.height)).toBeLessThanOrEqual(1);
  await expect(toolbar).toHaveCSS("border-radius", "0px");
  await expect(finder).toHaveCSS("border-radius", "0px");

  await page.getByRole("button", { name: "Use Ubuntu interface style" }).click();
  await expect(page.locator("[data-ubuntu-top-panel]")).toBeHidden();
  expect(Math.abs((await toolbar.boundingBox())!.y)).toBeLessThanOrEqual(1);
  await page.getByRole("button", { name: "Use Apple interface style" }).click();

  await restore.click();

  await expect(desktop).toHaveAttribute("data-window-maximized", "false");
  await expect(finder).toHaveAttribute("data-finder-window-maximized", "false");
  await expect(dock).toBeVisible();
  await expect(page.getByRole("button", { name: "Maximize Who am I?" })).toBeFocused();
});

test("keeps the workspace maximized when navigating from the folder sidebar", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");

  await page.getByRole("button", { name: "Maximize Who am I?" }).click();
  await page
    .getByRole("navigation", { name: "Page menu" })
    .getByRole("link", { name: "Projects" })
    .click();

  await expect(page).toHaveURL(/\/en\/work$/);
  await expect(page.locator("[data-system-desktop]")).toHaveAttribute(
    "data-window-maximized",
    "true",
  );
  await expect(page.locator("[data-finder-window]")).toHaveAttribute(
    "data-finder-window-maximized",
    "true",
  );
  await expect(page.getByRole("button", { name: "Restore Projects window size" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Apple Dock" })).toBeHidden();
});

test("minimizes and restores the active folder from the launcher", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");

  const finder = page.locator("[data-finder-window]");
  const currentFolder = page.locator('[data-ubuntu-launcher-shortcut="home"]');

  await page.getByRole("button", { name: "Minimize Who am I?" }).click();
  await expect(finder).toBeHidden();
  await expect(currentFolder).not.toHaveAttribute("aria-current");

  const restore = page.getByRole("button", { name: "Restore Who am I? from the Dock" });
  await expect(restore).toBeFocused();
  await restore.press("Enter");
  await expect(finder).toBeVisible();
  await expect(finder).toBeFocused();
  await expect(currentFolder).toHaveAttribute("aria-current", "page");
});

test("restores a minimized folder through its active folder shortcut", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");

  const finder = page.locator("[data-finder-window]");
  const currentFolder = page.locator('[data-ubuntu-launcher-shortcut="home"]');

  await page.getByRole("button", { name: "Minimize Who am I?" }).click();
  await expect(finder).toBeHidden();
  await currentFolder.click();
  await expect(finder).toBeVisible();
  await expect(page).toHaveURL(/\/en$/);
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

test("switches palette and locale from the browserless toolbar", async ({ page }) => {
  await page.goto("/en/work");

  await page.getByRole("button", { name: "Use Slate palette" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-palette", "slate");
  await page
    .locator("[data-workspace-toolbar]")
    .getByRole("link", { name: "Switch language to Українська" })
    .click();

  await expect(page).toHaveURL(/\/uk\/work$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
  await expect(page.getByRole("heading", { level: 1, name: "Проєкти" })).toHaveCount(1);
  await expect(page.locator("[data-workspace-toolbar]")).toBeVisible();
});

test("supports skip navigation and avoids document overflow at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/en");
  await page.keyboard.press("Tab");

  const skipLink = page.getByRole("link", { name: "Skip to content" });
  await expect(skipLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  const documentOverflows = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(documentOverflows).toBe(false);
  await expect(page.locator('[data-ubuntu-launcher-shortcut="contact"]')).toBeAttached();
});

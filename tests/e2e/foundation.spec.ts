import { expect, test } from "@playwright/test";
import {
  getHomepageHeroContent,
  getWorkspaceNavigationContent,
} from "../../src/content/components";
import type { AppLocale } from "../../src/i18n/routing";

const testOrigin = "http://127.0.0.1:3100";

test.beforeEach(async ({ page }, testInfo) => {
  if (!testInfo.title.toLowerCase().includes("welcome")) {
    await page.addInitScript(() => {
      window.localStorage.setItem("pardus.system-welcome-v1", "complete");
    });
  }
});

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

const workspaceNavigationNames = {
  en: "Workspace pages",
  uk: "Сторінки робочого простору",
  tr: "Çalışma alanı sayfaları",
  "uk-ru": "Страницы рабочего пространства",
} as const;

const caseStudyCarouselNames = {
  en: "Selected case studies",
  uk: "Вибрані кейси",
  tr: "Seçili vaka çalışmaları",
  "uk-ru": "Выбранные кейсы",
} as const;

function heroHeading(locale: AppLocale) {
  const { titleLead, titleAccent } = getHomepageHeroContent(locale).content;
  return `${titleLead} ${titleAccent}`.replace(/\s+/g, " ").trim();
}

test("renders the approved Apple Safari and Finder workspace", async ({ page }) => {
  const hero = getHomepageHeroContent("en").content;
  const homeLabel = getWorkspaceNavigationContent("en").find(({ id }) => id === "home")!.label;
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto("/en");

  const main = page.getByRole("main");
  const workspacePages = page.getByRole("navigation", { name: "Workspace pages" });
  const dock = page.getByRole("navigation", { name: "Apple Dock" });

  await expect(page).toHaveTitle(/PARRDUS-SOLUTIONS/);
  await expect(main).toHaveCount(1);
  await expect(main).toHaveClass(/workspace-shell/);
  await expect(page.getByRole("heading", { level: 1, name: hero.windowTitle })).toHaveCount(1);
  await expect(page.getByText("pardus.solutions")).toBeVisible();
  await expect(workspacePages).toHaveAttribute("data-workspace-navigation", "safari");
  await expect(workspacePages.getByRole("link")).toHaveCount(8);
  await expect(workspacePages.getByRole("link", { name: homeLabel })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(page.getByRole("navigation", { name: "Page menu" }).getByRole("link")).toHaveCount(
    8,
  );

  const interfaceStyle = page.getByRole("group", { name: "Interface style" });
  await expect(interfaceStyle).toBeVisible();
  await expect(
    interfaceStyle.getByRole("button", { name: "Apple interface style active" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    interfaceStyle.getByRole("button", { name: "Use Ubuntu interface style" }),
  ).toHaveAttribute("aria-pressed", "false");
  await expect(
    interfaceStyle.getByRole("button", {
      name: "Use Windows 11 interface style",
    }),
  ).toBeEnabled();
  await expect(page.getByRole("group", { name: "Color theme" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Language" }).getByRole("link")).toHaveCount(3);

  await expect(page.locator("[data-finder-window]")).toHaveCount(1);
  await expect(page.locator("[data-page-sections]")).toHaveCSS("gap", "30px");
  await expect(page.locator("[data-window-controls]")).toHaveCount(2);
  await expect(
    page.getByRole("heading", {
      level: 2,
      name: heroHeading("en"),
    }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: hero.primaryAction })).toHaveAttribute(
    "href",
    "/en/work",
  );
  await expect(page.getByRole("link", { name: hero.secondaryAction })).toHaveAttribute(
    "href",
    "/en/capabilities",
  );
  await expect(page.getByText(hero.facts.locatedAt.value)).toBeVisible();
  await expect(page.getByText(hero.facts.aiOfChoice.value)).toBeVisible();
  await expect(page.getByText(hero.facts.passion.value)).toBeVisible();
  const heroStory = page.getByRole("region", { name: hero.story.carouselLabel });
  await expect(heroStory.getByText(hero.story.slides[0]!)).toBeVisible();
  await expect(heroStory.getByText("Part 1 / 3")).toBeVisible();
  await heroStory.getByRole("button", { name: hero.story.continueReading }).click();
  await expect(heroStory.getByText(hero.story.slides[1]!)).toBeVisible();
  await expect(heroStory.getByText("Part 2 / 3")).toBeVisible();
  await heroStory.getByRole("button", { name: hero.story.previous }).click();
  await expect(heroStory.getByText(hero.story.slides[0]!)).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Selected systems and responsibilities" }),
  ).toHaveCount(0);
  await expect(page.locator(".brand-watermark")).toHaveCount(1);
  await expect(dock.locator("[data-safari-dock-button]")).toHaveCount(1);
  await expect(dock.locator("[data-ubuntu-launcher-shortcut]")).toHaveCount(8);
  await expect(dock.locator('[data-ubuntu-launcher-shortcut="home"]')).toHaveAttribute(
    "aria-current",
    "page",
  );

  const browserBounds = await main.evaluate((element) => element.getBoundingClientRect().toJSON());
  expect(browserBounds.left).toBeLessThanOrEqual(8);
  expect(1440 - browserBounds.right).toBeLessThanOrEqual(8);
});

test("reveals native system wallpapers when the browser is minimized", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/en");

  const desktop = page.locator("[data-system-desktop]");
  const currentFolder = page.locator('[data-ubuntu-launcher-shortcut="home"]');
  await expect(desktop).toHaveCSS("background-color", "rgb(10, 20, 49)");
  await expect(desktop).toHaveCSS("background-image", /mac-bg\.webp/);
  await expect(currentFolder).toHaveAttribute("aria-current", "page");
  await page.getByRole("button", { name: "Minimize Safari" }).click();
  await expect(desktop).toHaveAttribute("data-apple-desktop-state", "minimized");
  await expect(currentFolder).not.toHaveAttribute("aria-current");

  await page.getByRole("button", { name: "Restore Safari" }).click();
  await page.getByRole("button", { name: "Use Ubuntu interface style" }).click();
  await expect(desktop).toHaveCSS("background-color", "rgb(44, 0, 30)");
  await expect(desktop).toHaveCSS("background-image", /ubuntu-bg\.jpg/);
  await page.getByRole("button", { name: "Minimize Firefox" }).click();
  await expect(desktop).toHaveAttribute("data-apple-desktop-state", "minimized");
  await expect(currentFolder).not.toHaveAttribute("aria-current");

  await currentFolder.click();
  await expect(desktop).toHaveAttribute("data-apple-desktop-state", "open");
  await expect(currentFolder).toHaveAttribute("aria-current", "page");
  await page.getByRole("button", { name: "Use Windows 11 interface style" }).click();
  await expect(desktop).toHaveCSS("background-color", "rgb(6, 16, 36)");
  await expect(desktop).toHaveCSS("background-image", /windows-bg\.jpg/);
  await page.getByRole("button", { name: "Minimize Microsoft Edge" }).click();
  await expect(desktop).toHaveAttribute("data-apple-desktop-state", "minimized");
  await expect(currentFolder).not.toHaveAttribute("aria-current");
  await currentFolder.click();
  await expect(desktop).toHaveAttribute("data-apple-desktop-state", "open");
  await expect(currentFolder).toHaveAttribute("aria-current", "page");
});

test("shows at most two Selected Work cards on desktop and one on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/en/work");

  const index = page.getByRole("region", { name: "Selected systems and responsibilities" });
  const tablist = index.getByRole("tablist", { name: "Project categories" });
  const carousel = index.getByRole("region", { name: "Selected case studies" });
  const allTab = tablist.getByRole("tab", { name: "All selected" });
  const webTab = tablist.getByRole("tab", { name: "Web platforms" });
  const commerceTab = tablist.getByRole("tab", { name: "Commerce" });
  const activePanel = () => index.getByRole("tabpanel");

  await expect(tablist.getByRole("tab")).toHaveCount(4);
  await expect(carousel).toHaveAttribute("data-visible-case-count", "2");
  const allCases = activePanel().locator("[data-case-study-card]");
  const allCaseCount = await allCases.count();
  expect(allCaseCount).toBeGreaterThan(2);
  await expect(index.getByText(`Case 1–2 / ${allCaseCount}`)).toBeVisible();
  await expect(activePanel().locator('[data-case-study-card][aria-hidden="false"]')).toHaveCount(2);

  await index.getByRole("button", { name: "Next case study" }).click();
  await expect(index.getByText(`Case 3–4 / ${allCaseCount}`)).toBeVisible();
  await expect(activePanel().locator('[data-case-study-card][aria-hidden="false"]')).toHaveCount(2);

  await commerceTab.click();
  expect(await activePanel().locator("[data-case-study-card]").count()).toBeGreaterThan(0);
  await allTab.click();
  await expect(index.getByText(`Case 3–4 / ${allCaseCount}`)).toBeVisible();
  await allTab.press("ArrowRight");
  await expect(webTab).toBeFocused();
  await expect(webTab).toHaveAttribute("aria-selected", "true");

  await page.setViewportSize({ width: 390, height: 844 });
  await allTab.click();
  await expect(carousel).toHaveAttribute("data-visible-case-count", "1");
  await expect(index.getByText(`Case 3 / ${allCaseCount}`)).toBeVisible();
  await expect(carousel.locator('[data-case-study-card][aria-hidden="false"]')).toHaveCount(1);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    ),
  ).toBe(false);
});

test("navigates Safari tabs and marks one active file", async ({ page }) => {
  await page.goto("/en");
  const workspacePages = page.getByRole("navigation", { name: "Workspace pages" });
  const homeTab = workspacePages.getByRole("link", { name: "Who am I?" });
  const workTab = workspacePages.getByRole("link", { name: "Projects" });
  const capabilitiesTab = workspacePages.getByRole("link", { name: "Capabilities" });

  await expect(workspacePages.locator('[aria-current="page"]')).toHaveCount(1);
  await workTab.click();
  await expect(page).toHaveURL(/\/en\/work#workspace-section$/);
  await expect(page).toHaveTitle(/Projects · PARRDUS-SOLUTIONS/);
  await expect(page.getByRole("heading", { level: 1, name: "Projects" })).toHaveCount(1);
  await expect(page.locator("[data-finder-window]")).toHaveCount(1);
  await expect(
    page.getByRole("region", { name: "Selected systems and responsibilities" }),
  ).toBeVisible();
  await expect(workTab).toHaveAttribute("aria-current", "page");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

  await capabilitiesTab.click();
  await expect(page).toHaveURL(/\/en\/capabilities#workspace-section$/);
  await expect(capabilitiesTab).toHaveAttribute("aria-current", "page");
  await homeTab.click();
  await expect(page).toHaveURL(/\/en#workspace-section$/);
  await expect(homeTab).toHaveAttribute("aria-current", "page");
});

test("closes workspace tabs and restores them from the Apple Dock", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/en");

  const workspaceTabs = page.getByRole("navigation", { name: "Workspace pages" });
  const workTab = workspaceTabs.getByRole("link", { name: "Projects" });
  const capabilitiesTab = workspaceTabs.getByRole("link", { name: "Capabilities" });
  const closeWorkTab = workspaceTabs.getByRole("button", { name: "Close Projects tab" });

  await closeWorkTab.focus();
  await closeWorkTab.press("Enter");
  await expect(workspaceTabs.getByRole("link")).toHaveCount(7);
  await expect(workTab).toHaveCount(0);
  await expect(capabilitiesTab).toBeFocused();

  await page
    .getByRole("navigation", { name: "Apple Dock" })
    .getByRole("link", { name: "Projects" })
    .click();

  await expect(page).toHaveURL(/\/en\/work#workspace-section$/);
  await expect(workspaceTabs.getByRole("link")).toHaveCount(8);
  await expect(workspaceTabs.getByRole("link", { name: "Projects" })).toHaveAttribute(
    "aria-current",
    "page",
  );

  await page.setViewportSize({ width: 390, height: 844 });
  await workspaceTabs.getByRole("button", { name: "Close Capabilities tab" }).click();
  await expect(workspaceTabs.getByRole("link")).toHaveCount(7);
  await expect(workspaceTabs.getByRole("link", { name: "Capabilities" })).toHaveCount(0);
});

test("restores closed tabs from each system launcher", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/en");

  const workspaceTabs = page.getByRole("navigation", { name: "Workspace pages" });

  await workspaceTabs.getByRole("button", { name: "Close Who am I? tab" }).click();
  await page
    .locator('[data-finder-window-id="homepage-hero"]')
    .getByRole("button", { name: "Minimize Who am I?" })
    .click();
  await page
    .getByRole("navigation", { name: "Apple Dock" })
    .getByRole("button", { name: "Restore Who am I? from the Dock" })
    .click();
  await expect(workspaceTabs.getByRole("link", { name: "Who am I?" })).toHaveCount(1);

  await page.getByRole("button", { name: "Use Ubuntu interface style" }).click();
  await workspaceTabs.getByRole("button", { name: "Close Projects tab" }).click();
  await page.locator('[data-ubuntu-launcher-shortcut="work"]').click();
  await expect(page).toHaveURL(/\/en\/work#workspace-section$/);
  await expect(workspaceTabs.getByRole("link", { name: "Projects" })).toHaveAttribute(
    "aria-current",
    "page",
  );

  await page.getByRole("button", { name: "Use Windows 11 interface style" }).click();
  await workspaceTabs.getByRole("button", { name: "Close Capabilities tab" }).click();
  await page.locator('[data-ubuntu-launcher-shortcut="capabilities"]').click();
  await expect(page).toHaveURL(/\/en\/capabilities#workspace-section$/);
  await expect(workspaceTabs.getByRole("link", { name: "Capabilities" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("renders one page menu inside each section window", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const route of ["/en", "/en/work", "/en/about"] as const) {
    await page.goto(route);
    await expect(page.getByRole("navigation", { name: "Page menu" })).toHaveCount(1);
    await expect(page.locator("[data-finder-window]")).toHaveCount(1);
  }
});

test("minimizes Safari into the persistent Apple Dock and restores it by keyboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/en");

  const stage = page.locator("[data-safari-window-stage]");
  const dock = page.getByRole("navigation", { name: "Apple Dock" });
  const homeFolder = dock.getByRole("link", { name: "Who am I?" });
  const minimize = page.getByRole("button", { name: "Minimize Safari" });

  await expect(dock).toBeVisible();
  await expect(homeFolder).toHaveAttribute("aria-current", "page");
  await expect(dock.getByRole("button", { name: "Focus Safari" })).toBeVisible();
  const stageBounds = await stage.evaluate((item) => item.getBoundingClientRect().toJSON());
  const dockBounds = await dock.evaluate((item) => item.getBoundingClientRect().toJSON());
  expect(stageBounds.bottom).toBeGreaterThan(dockBounds.top);
  await expect(dock).toHaveCSS("position", "fixed");
  await minimize.focus();
  await expect(minimize).toBeFocused();
  await minimize.press("Enter");

  await expect(stage).toHaveAttribute("data-safari-window-state", "minimized");
  const minimizeEffect = await stage.evaluate((element) => {
    const animation = element.getAnimations().find(({ id }) => id === "safari-genie-minimize");
    const keyframes =
      animation?.effect instanceof KeyframeEffect ? animation.effect.getKeyframes() : [];

    return {
      duration: animation?.effect?.getTiming().duration,
      transforms: keyframes.map(({ transform }) => transform),
    };
  });
  expect(minimizeEffect.duration).toBeCloseTo(760 / 3, 2);
  expect(minimizeEffect.transforms.some((transform) => String(transform).includes("skew"))).toBe(
    true,
  );
  expect(minimizeEffect.transforms.some((transform) => String(transform).includes("rotate"))).toBe(
    true,
  );
  await expect(dock.getByRole("button", { name: "Restore Safari" })).toBeFocused();
  await expect(homeFolder).not.toHaveAttribute("aria-current");
  await homeFolder.click();

  await expect(stage).toHaveAttribute("data-safari-window-state", "open");
  await expect(page.locator("#workspace-section")).toBeFocused();
  await expect(homeFolder).toHaveAttribute("aria-current", "page");
  await expect(dock.getByRole("button", { name: "Focus Safari" })).toBeVisible();
});

test("returns to the exact page top from every system browser launcher", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/en");

  const main = page.getByRole("main");
  const systems = [
    { switcher: null, launcher: "Apple Dock", browser: "Focus Safari" },
    {
      switcher: "Use Ubuntu interface style",
      launcher: "Ubuntu launcher",
      browser: "Focus Firefox",
    },
    {
      switcher: "Use Windows 11 interface style",
      launcher: "Windows taskbar",
      browser: "Focus Microsoft Edge",
    },
  ] as const;

  for (const system of systems) {
    if (system.switcher) await page.getByRole("button", { name: system.switcher }).click();

    await page.evaluate(() => window.scrollTo(0, 700));
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

    await page
      .getByRole("navigation", { name: system.launcher })
      .getByRole("button", { name: system.browser })
      .click();

    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(main).toBeFocused();
  }
});

test("minimizes each page section as its own restorable Dock folder", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/en");

  const dock = page.getByRole("navigation", { name: "Apple Dock" });
  const homeWindow = page.locator('[data-finder-window-id="homepage-hero"]');
  const homeLauncherFolder = dock.getByRole("link", { name: "Who am I?" });

  await expect(homeLauncherFolder).toHaveAttribute("aria-current", "page");
  await homeWindow.getByRole("button", { name: "Minimize Who am I?" }).focus();
  await page.keyboard.press("Enter");
  await expect(homeWindow).toHaveAttribute("data-finder-window-state", "minimized");
  await expect(homeLauncherFolder).not.toHaveAttribute("aria-current");

  const minimizedHomeFolder = dock.getByRole("button", {
    name: "Restore Who am I? from the Dock",
  });
  await expect(minimizedHomeFolder).toBeFocused();
  await expect(dock.locator('[data-minimized-finder-count="1"]')).toBeVisible();
  await expect(minimizedHomeFolder.getByText("Who am I?", { exact: true })).toBeVisible();

  await homeLauncherFolder.click();
  await expect(homeWindow).toHaveAttribute("data-finder-window-state", "open");
  await expect(homeWindow).toBeFocused();
  await expect(homeLauncherFolder).toHaveAttribute("aria-current", "page");
  await expect(dock.locator('[data-minimized-finder-count="0"]')).toBeVisible();

  await page
    .getByRole("navigation", { name: "Workspace pages" })
    .getByRole("link", { name: "Projects" })
    .click();
  const workWindow = page.locator('[data-finder-window-id="homepage-case-studies"]');
  const projectsLauncherFolder = dock.getByRole("link", { name: "Projects" });
  await expect(projectsLauncherFolder).toHaveAttribute("aria-current", "page");
  await workWindow.getByRole("button", { name: "Minimize Projects" }).click();
  await expect(workWindow).toHaveAttribute("data-finder-window-state", "minimized");
  await expect(projectsLauncherFolder).not.toHaveAttribute("aria-current");
  await expect(dock.locator('[data-minimized-finder-count="1"]')).toBeVisible();
  const finderEffect = await workWindow.evaluate((element) => {
    const animation = element
      .getAnimations()
      .find(({ id }) => id === "finder-genie-homepage-case-studies");
    const keyframes =
      animation?.effect instanceof KeyframeEffect ? animation.effect.getKeyframes() : [];

    return {
      duration: animation?.effect?.getTiming().duration,
      transforms: keyframes.map(({ transform }) => transform),
    };
  });
  expect(finderEffect.duration).toBeCloseTo(760 / 3, 2);
  expect(finderEffect.transforms.some((transform) => String(transform).includes("skew"))).toBe(
    true,
  );
  const minimizedWorkFolder = dock.getByRole("button", {
    name: "Restore Projects from the Dock",
  });
  await expect(minimizedWorkFolder.getByText("Projects", { exact: true })).toBeVisible();

  await projectsLauncherFolder.click();
  await expect(workWindow).toHaveAttribute("data-finder-window-state", "open");
  await expect(workWindow).toBeFocused();
  await expect(projectsLauncherFolder).toHaveAttribute("aria-current", "page");
  await expect(dock.locator('[data-minimized-finder-count="0"]')).toBeVisible();
  await expect(dock.getByRole("group", { name: "Minimized Finder windows" })).toHaveCount(0);
});

test("removes the Safari minimize transition when reduced motion is requested", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");

  const stage = page.locator("[data-safari-window-stage]");
  await page.getByRole("button", { name: "Minimize Safari" }).click();
  await expect(stage).toHaveAttribute("data-safari-window-state", "minimized");
  const animationDuration = await stage.evaluate(
    (element) =>
      element
        .getAnimations()
        .find(({ id }) => id === "safari-genie-minimize")
        ?.effect?.getTiming().duration,
  );
  expect(animationDuration).toBe(1);
  await expect(stage).toHaveCSS("opacity", "0");

  await page.getByRole("button", { name: "Restore Safari" }).click();
  await expect(stage).toHaveAttribute("data-safari-window-state", "open");

  const homeWindow = page.locator('[data-finder-window-id="homepage-hero"]');
  await homeWindow.getByRole("button", { name: "Minimize Who am I?" }).click();
  await expect(homeWindow).toHaveAttribute("data-finder-window-state", "minimized");
  const finderAnimationDuration = await homeWindow.evaluate(
    (element) =>
      element
        .getAnimations()
        .find(({ id }) => id === "finder-genie-homepage-hero")
        ?.effect?.getTiming().duration,
  );
  expect(finderAnimationDuration).toBe(1);
});

test("disables carousel movement for reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");

  await expect(page.getByRole("navigation", { name: "Workspace pages" })).toBeVisible();
  expect(
    await page
      .locator("[data-hero-story] button")
      .last()
      .evaluate((button) => Number.parseFloat(getComputedStyle(button).transitionDuration)),
  ).toBeLessThanOrEqual(0.001);

  await page
    .getByRole("navigation", { name: "Workspace pages" })
    .getByRole("link", { name: "Projects" })
    .click();
  expect(
    await page
      .locator("[data-case-study-track]")
      .first()
      .evaluate((track) => Number.parseFloat(getComputedStyle(track).transitionDuration)),
  ).toBeLessThanOrEqual(0.001);
});

test("keeps the hero story and facts positions stable across slides", async ({ page }) => {
  await page.goto("/en");

  const story = page.locator("[data-hero-story]");
  const facts = page.locator('[data-finder-window-id="homepage-hero"] dl');
  const next = story.getByRole("button").last();
  const geometry = async () => {
    const [storyGeometry, factsTop] = await Promise.all([
      story.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        return { height: bounds.height, top: bounds.top + window.scrollY };
      }),
      facts.evaluate((element) => element.getBoundingClientRect().top + window.scrollY),
    ]);

    return { storyHeight: storyGeometry.height, storyTop: storyGeometry.top, factsTop };
  };

  const initial = await geometry();

  await next.click();
  const secondSlide = await geometry();
  await next.click();
  const thirdSlide = await geometry();

  for (const current of [secondSlide, thirdSlide]) {
    expect(Math.abs(current.storyHeight - initial.storyHeight)).toBeLessThanOrEqual(1);
    expect(Math.abs(current.storyTop - initial.storyTop)).toBeLessThanOrEqual(1);
    expect(Math.abs(current.factsTop - initial.factsTop)).toBeLessThanOrEqual(1);
  }
});

test("renders additional workspace pages inside a Finder window", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const addedPages = [
    {
      route: "/en/capabilities",
      title: "Capabilities",
      tab: "Capabilities",
      bodyHeading: "What I build and lead",
    },
    {
      route: "/en/approach",
      title: "Approach",
      tab: "Approach",
      bodyHeading: "How the work happens",
    },
    {
      route: "/en/independent-work",
      title: "Independent Work",
      tab: "Independent Work",
      bodyHeading: "Independent Work",
    },
    {
      route: "/en/insights",
      title: "Insights",
      tab: "Insights",
      bodyHeading: "Insights",
    },
    {
      route: "/en/about",
      title: "About",
      tab: "About",
      bodyHeading: "About Ozzy",
    },
    {
      route: "/en/contact",
      title: "Contact",
      tab: "Contact",
      bodyHeading: "Start with the system, not the sales pitch.",
    },
  ] as const;

  for (const { route, title, tab, bodyHeading } of addedPages) {
    await page.goto(route);
    await expect(page).toHaveTitle(new RegExp(`${title} · PARRDUS-SOLUTIONS`));
    await expect(page.getByRole("heading", { level: 1, name: title })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 2, name: bodyHeading })).toBeVisible();
    await expect(page.locator("[data-finder-window]")).toHaveCount(1);
    await expect(page.getByRole("navigation", { name: "Page menu" })).toHaveCount(1);
    await expect(
      page.getByRole("navigation", { name: "Workspace pages" }).getByRole("link", { name: tab }),
    ).toHaveAttribute("aria-current", "page");
  }
});

test("switches and persists the selected palette", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator("html")).toHaveAttribute("data-palette", "atelier");
  await page.getByRole("button", { name: "Use Amber palette" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-palette", "amber");
  await page
    .getByRole("navigation", { name: "Workspace pages" })
    .getByRole("link", { name: "Projects" })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-palette", "amber");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-palette", "amber");
  await expect(page.getByRole("button", { name: "Use Amber palette" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("welcomes first-time visitors and remembers their system choice", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.addInitScript(() => {
    const browserWindow = window as Window & { defaultDesktopVisibleBeforeWelcome?: boolean };
    browserWindow.defaultDesktopVisibleBeforeWelcome = false;

    const sampleFirstVisit = () => {
      const desktop = document.querySelector<HTMLElement>("[data-system-desktop]");
      const dialog = document.querySelector<HTMLDialogElement>("[data-system-welcome-dialog]");

      if (
        desktop &&
        getComputedStyle(desktop).visibility !== "hidden" &&
        (!dialog || getComputedStyle(dialog).display === "none")
      ) {
        browserWindow.defaultDesktopVisibleBeforeWelcome = true;
      }

      if (document.readyState !== "complete") requestAnimationFrame(sampleFirstVisit);
    };

    requestAnimationFrame(sampleFirstVisit);
  });
  await page.goto("/en");

  const welcomeDialog = page.locator("[data-system-welcome-dialog]");
  const welcome = page.getByRole("dialog", { name: "Choose your interface style" });
  const appleChoice = welcome.getByRole("button", {
    name: "Continue with the Apple interface style",
  });
  const ubuntuChoice = welcome.getByRole("button", {
    name: "Continue with the Ubuntu interface style",
  });
  const windowsChoice = welcome.getByRole("button", {
    name: "Continue with the Windows interface style",
  });

  await expect(welcome).toBeVisible();
  await expect(appleChoice).toBeFocused();
  await expect(windowsChoice).toBeEnabled();
  expect(
    await page.evaluate(
      () =>
        (window as Window & { defaultDesktopVisibleBeforeWelcome?: boolean })
          .defaultDesktopVisibleBeforeWelcome,
    ),
  ).toBe(false);
  await expect(welcome.locator(".system-welcome-panel")).toHaveCSS(
    "background-color",
    "rgb(16, 39, 68)",
  );
  expect(
    await welcome
      .locator(".system-welcome-panel")
      .evaluate((element) => getComputedStyle(element, "::before").backgroundImage),
  ).toContain("logo-light-transparent.png");
  await expect(welcome.getByRole("navigation", { name: "Language" })).toBeVisible();
  await expect(welcome.getByRole("group", { name: "Color theme" })).toBeVisible();

  const paperPalette = welcome.getByRole("button", { name: "Use Paper palette" });
  await paperPalette.click();
  await expect(page.locator("html")).toHaveAttribute("data-palette", "paper");
  await expect(paperPalette).toHaveAttribute("aria-pressed", "true");
  await expect(welcome.locator(".system-welcome-panel")).toHaveCSS(
    "background-color",
    "rgb(244, 247, 250)",
  );
  expect(await page.evaluate(() => window.localStorage.getItem("pardus.palette"))).toBe("paper");

  await welcome.getByRole("button", { name: "Use Atelier palette" }).click();
  await expect(welcome.locator(".system-welcome-panel")).toHaveCSS(
    "background-color",
    "rgb(16, 39, 68)",
  );

  await page.keyboard.press("Escape");
  await expect(welcome).toBeVisible();

  const ubuntuIcon = ubuntuChoice.locator(".system-persona-icon");
  await expect(ubuntuIcon).toHaveCSS("filter", /grayscale\(1\)/);
  await ubuntuChoice.hover();
  await expect(ubuntuIcon).toHaveCSS("filter", /grayscale\(0\)/);

  await ubuntuChoice.click();
  await expect(welcome).toBeHidden();
  await expect(page.locator("html")).toHaveAttribute("data-system-theme", "ubuntu");
  await expect(page.locator("html")).toHaveAttribute("data-system-welcome", "complete");
  await expect(page.getByRole("main")).toBeFocused();
  expect(
    await page.evaluate(() => ({
      systemTheme: window.localStorage.getItem("pardus.system-theme"),
      welcome: window.localStorage.getItem("pardus.system-welcome-v1"),
    })),
  ).toEqual({ systemTheme: "ubuntu", welcome: "complete" });

  expect(
    await welcomeDialog.evaluate((dialog) => {
      document.documentElement.dataset.systemWelcome = "pending";
      dialog.removeAttribute("open");
      const display = getComputedStyle(dialog).display;
      document.documentElement.dataset.systemWelcome = "complete";
      return display;
    }),
  ).toBe("block");

  await page.addInitScript(() => {
    const browserWindow = window as Window & {
      renderGuardVisibleBeforeLoad?: boolean;
      unguardedDesktopVisibleBeforeLoad?: boolean;
      welcomeDialogVisibleBeforeLoad?: boolean;
      wrongSystemDesktopVisibleBeforeLoad?: boolean;
    };
    browserWindow.renderGuardVisibleBeforeLoad = false;
    browserWindow.unguardedDesktopVisibleBeforeLoad = false;
    browserWindow.welcomeDialogVisibleBeforeLoad = false;
    browserWindow.wrongSystemDesktopVisibleBeforeLoad = false;

    const sampleReturnVisit = () => {
      const dialog = document.querySelector<HTMLDialogElement>("[data-system-welcome-dialog]");
      const desktop = document.querySelector<HTMLElement>("[data-system-desktop]");
      const renderGuard = document.querySelector<HTMLElement>("[data-workspace-render-guard]");

      if (renderGuard && getComputedStyle(renderGuard).display !== "none") {
        browserWindow.renderGuardVisibleBeforeLoad = true;
      }

      if (
        document.documentElement.dataset.workspaceHydrated !== "ready" &&
        desktop &&
        getComputedStyle(desktop).visibility !== "hidden"
      ) {
        browserWindow.unguardedDesktopVisibleBeforeLoad = true;
      }

      if (dialog && getComputedStyle(dialog).display !== "none") {
        browserWindow.welcomeDialogVisibleBeforeLoad = true;
      }

      if (
        desktop &&
        getComputedStyle(desktop).visibility !== "hidden" &&
        document.documentElement.dataset.systemTheme !== "ubuntu"
      ) {
        browserWindow.wrongSystemDesktopVisibleBeforeLoad = true;
      }

      if (document.readyState !== "complete") requestAnimationFrame(sampleReturnVisit);
    };

    requestAnimationFrame(sampleReturnVisit);
  });
  await page.reload();
  await expect(welcome).toBeHidden();
  await expect(page.locator("html")).toHaveAttribute("data-system-theme", "ubuntu");
  await expect(page.locator("html")).toHaveAttribute("data-workspace-hydrated", "ready");
  await expect(page.locator("[data-workspace-render-guard]")).toBeHidden();
  expect(
    await page.evaluate(
      () =>
        (window as Window & { renderGuardVisibleBeforeLoad?: boolean })
          .renderGuardVisibleBeforeLoad,
    ),
  ).toBe(true);
  expect(
    await page.evaluate(
      () =>
        (window as Window & { unguardedDesktopVisibleBeforeLoad?: boolean })
          .unguardedDesktopVisibleBeforeLoad,
    ),
  ).toBe(false);
  expect(
    await page.evaluate(
      () =>
        (window as Window & { welcomeDialogVisibleBeforeLoad?: boolean })
          .welcomeDialogVisibleBeforeLoad,
    ),
  ).toBe(false);
  expect(
    await page.evaluate(
      () =>
        (window as Window & { wrongSystemDesktopVisibleBeforeLoad?: boolean })
          .wrongSystemDesktopVisibleBeforeLoad,
    ),
  ).toBe(false);
});

test("localizes the first-visit welcome screen in every supported language", async ({ page }) => {
  const localizedCopy = [
    { route: "/en", titleBefore: "I am a", settings: "Language and color" },
    { route: "/uk", titleBefore: "Я обираю", settings: "Мова та колір" },
    { route: "/tr", titleBefore: "Ben bir", settings: "Dil ve renk" },
    { route: "/uk-ru", titleBefore: "Я выбираю", settings: "Язык и цвет" },
  ] as const;

  for (const locale of localizedCopy) {
    await page.goto(locale.route);
    const welcome = page.getByRole("dialog");
    await expect(welcome).toBeVisible();
    await expect(welcome).toContainText(locale.titleBefore);
    await expect(welcome).toContainText(locale.settings);
  }
});

test("switches and persists the Ubuntu desktop foundation", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator("html")).toHaveAttribute("data-system-theme", "apple");

  await page.getByRole("button", { name: "Use Ubuntu interface style" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-system-theme", "ubuntu");
  await expect(page.locator("[data-system-desktop]")).toHaveCSS(
    "background-color",
    "rgb(44, 0, 30)",
  );
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#f4f2f0");
  await expect(page.getByRole("navigation", { name: "Ubuntu launcher" })).toBeVisible();

  await page
    .getByRole("navigation", { name: "Workspace pages" })
    .getByRole("link", { name: "Projects" })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-system-theme", "ubuntu");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-system-theme", "ubuntu");
  await expect(page.getByRole("button", { name: "Ubuntu interface style active" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("switches between Apple and Firefox Yaru foreground chrome", async ({ page }) => {
  await page.goto("/en");

  await expect(page.locator("html")).toHaveAttribute("data-system-theme", "apple");
  await expect(page.locator("[data-ubuntu-top-panel]")).toBeHidden();
  await expect(page.locator("[data-apple-browser-controls]")).toBeVisible();
  await expect(page.locator("[data-ubuntu-browser-controls]")).toBeHidden();

  const styleSwitcher = page.getByRole("group", { name: "Interface style" });
  const activeAppleIcon = styleSwitcher
    .getByRole("button", { name: "Apple interface style active" })
    .locator(".system-theme-icon");
  const ubuntuButton = styleSwitcher.getByRole("button", {
    name: "Use Ubuntu interface style",
  });
  const ubuntuIcon = ubuntuButton.locator(".system-theme-icon");
  await expect(styleSwitcher).toContainText("Choose your style");
  await expect(activeAppleIcon).toHaveCSS("filter", /grayscale\(0\)/);
  await expect(ubuntuIcon).toHaveCSS("filter", /grayscale\(1\)/);
  await ubuntuButton.hover();
  await expect(ubuntuIcon).toHaveCSS("filter", /grayscale\(0\)/);

  await ubuntuButton.click();
  await expect(page.locator("html")).toHaveAttribute("data-system-theme", "ubuntu");

  const topPanel = page.locator("[data-ubuntu-top-panel]");
  await expect(topPanel).toBeVisible();
  await expect(topPanel).toContainText("Activities");
  await expect(topPanel).toContainText("Firefox Web Browser");
  await expect(page.locator("[data-apple-browser-controls]")).toBeHidden();
  await expect(page.locator("[data-ubuntu-browser-leading]")).toBeVisible();
  await expect(page.locator("[data-ubuntu-browser-controls]")).toBeVisible();
  await expect(page.locator("[data-browser-chrome]")).toHaveCSS("color", "rgb(36, 31, 49)");
  await expect(page.getByRole("button", { name: "Minimize Firefox" })).toHaveCount(1);

  const activeTabAccent = await page
    .locator('[data-workspace-tab][data-active="true"]')
    .evaluate((tab) => getComputedStyle(tab, "::after").backgroundColor);
  expect(activeTabAccent).toBe("rgb(233, 84, 32)");

  const appleSystemButton = page.getByRole("button", { name: "Use Apple interface style" });
  await appleSystemButton.focus();
  await appleSystemButton.press("Enter");
  await expect(topPanel).toBeHidden();
  await expect(page.locator("[data-apple-browser-controls]")).toBeVisible();
  await expect(page.locator("[data-ubuntu-browser-controls]")).toBeHidden();
});

test("renders the complete Ubuntu launcher and Files window system", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/en");
  await page.getByRole("button", { name: "Use Ubuntu interface style" }).click();

  const launcher = page.getByRole("navigation", { name: "Ubuntu launcher" });
  const homeWindow = page.locator('[data-finder-window-id="homepage-hero"]');

  await expect(launcher).toBeVisible();
  await expect(launcher.locator("[data-safari-dock-button]")).toHaveCount(1);
  await expect(launcher.locator("[data-ubuntu-launcher-shortcut]")).toHaveCount(8);
  await expect(launcher.locator('[data-ubuntu-launcher-shortcut="home"]')).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(homeWindow.locator("[data-ubuntu-files-title]")).toBeVisible();
  await expect(homeWindow.locator("[data-ubuntu-files-title]")).toContainText("~/portfolio/hero");
  await expect(homeWindow.locator("[data-apple-files-controls]")).toBeHidden();
  await expect(homeWindow.locator("[data-ubuntu-files-controls]")).toBeVisible();

  const desktopGeometry = await page.evaluate(() => ({
    launcher: document
      .querySelector<HTMLElement>("[data-system-launcher]")!
      .getBoundingClientRect()
      .toJSON(),
    shell: document
      .querySelector<HTMLElement>(".workspace-shell")!
      .getBoundingClientRect()
      .toJSON(),
  }));
  expect(desktopGeometry.launcher.left).toBe(0);
  expect(desktopGeometry.launcher.width).toBeLessThanOrEqual(90);
  expect(desktopGeometry.shell.left).toBeGreaterThanOrEqual(desktopGeometry.launcher.right);
  expect(1440 - desktopGeometry.shell.right).toBeLessThanOrEqual(16);

  await page.setViewportSize({ width: 1280, height: 600 });
  expect(
    await launcher
      .locator("[data-system-launcher-tray]")
      .evaluate((element) => element.scrollHeight <= element.clientHeight),
  ).toBe(true);

  await homeWindow.getByRole("button", { name: "Minimize Who am I?" }).click();
  await expect(homeWindow).toHaveAttribute("data-finder-window-state", "minimized");
  const restore = launcher.getByRole("button", {
    name: "Restore Who am I? from the launcher",
  });
  await expect(restore).toBeFocused();
  await expect(restore.getByText("Who am I?", { exact: true })).toBeVisible();
  await restore.press("Enter");
  await expect(homeWindow).toHaveAttribute("data-finder-window-state", "open");
  await expect(homeWindow).toBeFocused();

  await page.setViewportSize({ width: 390, height: 844 });
  const mobileLauncherBounds = await launcher.evaluate((item) =>
    item.getBoundingClientRect().toJSON(),
  );
  expect(mobileLauncherBounds.left).toBe(0);
  expect(mobileLauncherBounds.right).toBe(390);
  expect(mobileLauncherBounds.bottom).toBe(844);
  expect(mobileLauncherBounds.height).toBeGreaterThanOrEqual(72);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    ),
  ).toBe(false);
});

test("renders and persists the adaptive Windows 11 workspace", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/en");
  await page.getByRole("button", { name: "Use Windows 11 interface style" }).click();

  const root = page.locator("html");
  const taskbar = page.getByRole("navigation", { name: "Windows taskbar" });
  const homeWindow = page.locator('[data-finder-window-id="homepage-hero"]');

  await expect(root).toHaveAttribute("data-system-theme", "windows");
  await expect(taskbar).toBeVisible();
  await expect(taskbar.locator("[data-safari-dock-button]")).toHaveCount(1);
  await expect(taskbar.locator("[data-ubuntu-launcher-shortcut]")).toHaveCount(8);
  await expect(taskbar.getByRole("button", { name: "Open Start" })).toBeVisible();
  await expect(page.locator("[data-windows-browser-leading]")).toBeVisible();
  await expect(page.locator("[data-windows-browser-controls]")).toBeVisible();
  await expect(page.locator("[data-apple-browser-controls]")).toBeHidden();
  await expect(homeWindow.locator("[data-windows-explorer-title]")).toContainText(
    "This PC/portfolio/hero",
  );
  await expect(homeWindow.locator("[data-windows-explorer-controls]")).toBeVisible();

  await taskbar.getByRole("button", { name: "Open Start" }).click();
  await expect(taskbar.getByText("Workspace folders")).toBeVisible();
  await expect(taskbar.locator("#windows-start-menu").getByRole("link")).toHaveCount(8);

  await homeWindow.getByRole("button", { name: "Minimize Who am I?" }).click();
  await expect(homeWindow).toHaveAttribute("data-finder-window-state", "minimized");
  const restore = taskbar.getByRole("button", {
    name: "Restore Who am I? from the taskbar",
  });
  await expect(restore).toBeFocused();
  await restore.press("Enter");
  await expect(homeWindow).toHaveAttribute("data-finder-window-state", "open");

  await page.getByRole("button", { name: "Use Paper palette" }).click();
  await expect(root).toHaveAttribute("data-palette", "paper");
  await expect(page.locator("[data-browser-chrome]")).toHaveCSS("color", "rgb(23, 32, 51)");

  await page.reload();
  await expect(root).toHaveAttribute("data-system-theme", "windows");
  await expect(
    page.getByRole("button", { name: "Windows 11 interface style active" }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("uses the requested logo source for dark and light palettes", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator(".brand-header-mark")).toHaveCSS(
    "background-image",
    /logo-light\.webp/,
  );
  await page.getByRole("button", { name: "Use Paper palette" }).click();
  await expect(page.locator(".brand-header-mark")).toHaveCSS("background-image", /logo-dark\.webp/);
});

test("keeps controls usable and the document contained at narrow widths", async ({ page }) => {
  for (const viewportWidth of [320, 390] as const) {
    await page.setViewportSize({ width: viewportWidth, height: 720 });

    for (const route of workspaceRoutes) {
      await page.goto(route);
      const paletteSizes = await page
        .getByRole("button", { name: /palette$/ })
        .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().toJSON()));
      const localeSizes = await page
        .getByRole("navigation", { name: "Language" })
        .getByRole("link")
        .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().toJSON()));
      const systemSizes = await page
        .getByRole("group", { name: "Interface style" })
        .locator("[data-system-theme]")
        .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().toJSON()));
      const dockButton = page.getByRole("navigation", { name: "Apple Dock" }).getByRole("button");
      const dockBounds = await dockButton.evaluate((item) => item.getBoundingClientRect().toJSON());

      expect(paletteSizes.every(({ width, height }) => width >= 44 && height >= 44)).toBe(true);
      expect(localeSizes.every(({ width, height }) => width >= 44 && height >= 44)).toBe(true);
      expect(systemSizes.every(({ width, height }) => width >= 44 && height >= 44)).toBe(true);
      expect(dockBounds.width).toBeGreaterThanOrEqual(44);
      expect(dockBounds.height).toBeGreaterThanOrEqual(44);
      expect(720 - dockBounds.bottom).toBeGreaterThanOrEqual(16);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
        ),
        `${route} overflows at ${viewportWidth}px`,
      ).toBe(false);
    }
  }
});

test("selects the browser locale and prefers a saved choice", async ({ browser }) => {
  const ukrainian = await browser.newContext({ locale: "uk-UA" });
  const ukrainianPage = await ukrainian.newPage();
  await ukrainianPage.goto(`${testOrigin}/`);
  await expect(ukrainianPage).toHaveURL(/\/uk$/);
  await expect(ukrainianPage.locator("html")).toHaveAttribute("lang", "uk");
  await ukrainian.close();

  const saved = await browser.newContext({ locale: "ru-RU" });
  await saved.addCookies([{ name: "NEXT_LOCALE", value: "tr", domain: "127.0.0.1", path: "/" }]);
  const savedPage = await saved.newPage();
  await savedPage.goto(`${testOrigin}/`);
  await expect(savedPage).toHaveURL(/\/tr$/);
  await expect(savedPage.locator("html")).toHaveAttribute("lang", "tr");
  await saved.close();
});

test("renders every supported locale in the Apple workspace", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const locales = [
    ["en", "en"],
    ["uk", "uk"],
    ["tr", "tr"],
    ["uk-ru", "ru"],
  ] as const;

  for (const [routeLocale, language] of locales) {
    const hero = getHomepageHeroContent(routeLocale).content;
    await page.goto(`/${routeLocale}`);
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await expect(page.getByRole("heading", { level: 1, name: hero.windowTitle })).toHaveCount(1);
    await expect(
      page.getByRole("heading", { level: 2, name: heroHeading(routeLocale) }),
    ).toBeVisible();
    const story = page.getByRole("region", { name: hero.story.carouselLabel });
    await expect(story.getByText(hero.story.slides[0]!)).toBeVisible();
    await expect(story.getByRole("button", { name: hero.story.continueReading })).toBeVisible();
    await expect(
      page.getByRole("region", { name: caseStudyCarouselNames[routeLocale] }),
    ).toHaveCount(0);
    await page
      .getByRole("navigation", { name: workspaceNavigationNames[routeLocale] })
      .locator(`[data-workspace-tab-link][href="/${routeLocale}/work#workspace-section"]`)
      .click();
    await expect(page).toHaveURL(new RegExp(`/${routeLocale}/work#workspace-section$`));
    await expect(
      page.getByRole("region", { name: caseStudyCarouselNames[routeLocale] }),
    ).toHaveAttribute("data-visible-case-count", "1");
  }
});

test("keeps Safari tabs scrollable on mobile without a hamburger", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/en");

  const tabs = page.getByRole("navigation", { name: "Workspace pages" });
  await expect(tabs).toBeVisible();
  await expect(tabs.getByRole("link")).toHaveCount(8);
  await expect(page.locator("[data-mobile-workspace-trigger]")).toHaveCount(0);
  expect(await tabs.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
  await tabs.getByRole("link", { name: "Projects" }).click();
  await expect(page).toHaveURL(/\/en\/work#workspace-section$/);
});

test("shows alternate locale flags and preserves the workspace page", async ({ page }) => {
  const rawScriptWarnings: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("Encountered a script tag while rendering React component")) {
      rawScriptWarnings.push(message.text());
    }
  });

  await page.goto("/en/work");
  const languageSwitcher = page.getByRole("navigation", { name: "Language" });
  await expect(languageSwitcher.getByRole("link")).toHaveCount(3);
  await expect(languageSwitcher.getByRole("link", { name: /English/ })).toHaveCount(0);
  await languageSwitcher.getByRole("link", { name: "Switch language to Türkçe" }).click();
  await expect(page).toHaveURL(/\/tr\/work$/);
  expect(rawScriptWarnings).toEqual([]);
});

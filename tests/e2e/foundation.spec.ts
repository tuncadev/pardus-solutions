import { expect, test, type Page } from "@playwright/test";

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

async function revealWorkspaceNavigation(page: Page) {
  const trigger = page.locator("[data-mobile-workspace-trigger]");

  if (await trigger.isVisible()) {
    await trigger.click();
  }
}

test("renders the approved System Atelier shell", async ({ page }) => {
  await page.goto("/en");

  await expect(page).toHaveTitle(/PARRDUS-SOLUTIONS/);
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "System Atelier" })).toBeVisible();
  await expect(page.getByText("PARRDUS-SOLUTIONS · Systems portfolio")).toBeVisible();
  await expect(page.getByText(/enterprise WordPress platforms/)).toBeVisible();
  await expect(page.getByRole("link", { name: "PARRDUS-SOLUTIONS" })).toBeVisible();
  await expect(page.getByRole("banner")).toHaveCount(1);
  await expect(page.locator(".brand-watermark")).toHaveCount(1);
  await revealWorkspaceNavigation(page);
  await expect(page.getByRole("navigation", { name: "Workspace pages" })).toContainText("home.tsx");
  await expect(
    page.getByRole("navigation", { name: "Workspace pages" }).getByRole("link"),
  ).toHaveCount(8);
  await expect(page.getByRole("group", { name: "Color theme" })).toBeVisible();
  await expect(page.getByRole("group", { name: "Color theme" })).toHaveCount(1);
  await expect(page.getByRole("navigation", { name: "Language" }).getByRole("link")).toHaveCount(3);
  await expect(
    page.getByRole("heading", { level: 2, name: "Complex systems, made legible." }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Review the case studies" })).toHaveAttribute(
    "href",
    "/en/work",
  );
  await expect(page.getByRole("link", { name: "Read the technical notes" })).toHaveAttribute(
    "href",
    "/en/notes",
  );
  await expect(page.getByText("36 deduplicated project families")).toBeVisible();
  await expect(page.locator("body")).not.toHaveCSS("overflow-x", "scroll");

  const pageShell = page.locator(".page-shell");
  const pageIntro = pageShell.locator(":scope > header.page-intro");
  const main = pageShell.locator(":scope > main#page-content");
  const workspaceShell = main.locator(":scope > section.workspace-shell");

  await expect(page.locator("main")).toHaveCount(1);
  await expect(pageIntro).toHaveCount(1);
  await expect(main).toHaveCount(1);
  await expect(workspaceShell).toHaveCount(1);
  await expect(workspaceShell.locator(":scope > header.workspace-header")).toHaveCount(1);
  await expect(workspaceShell.locator(":scope > div.workspace-content")).toHaveCount(1);
});

test("filters and navigates the case-study sliders", async ({ page }) => {
  await page.goto("/en");

  const caseStudyIndex = page.getByRole("region", {
    name: "Selected systems and responsibilities",
  });
  const categoryTabs = caseStudyIndex.getByRole("tablist", { name: "Project categories" });
  const allTab = categoryTabs.getByRole("tab", { name: "All selected" });
  const webTab = categoryTabs.getByRole("tab", { name: "Web platforms" });
  const commerceTab = categoryTabs.getByRole("tab", { name: "Commerce" });

  await expect(categoryTabs.getByRole("tab")).toHaveCount(4);
  await expect(caseStudyIndex.locator('[role="tabpanel"]')).toHaveCount(4);
  await expect(allTab).toHaveAttribute("aria-selected", "true");
  await expect(caseStudyIndex.getByRole("heading", { name: "PayEm case study" })).toBeVisible();
  await expect(caseStudyIndex.getByText("Case 1 / 3")).toBeVisible();

  await caseStudyIndex.getByRole("button", { name: "Next case study" }).click();
  await expect(caseStudyIndex.getByRole("heading", { name: "Maruderm case study" })).toBeVisible();
  await expect(caseStudyIndex.getByText("Case 2 / 3")).toBeVisible();

  await commerceTab.click();
  await expect(commerceTab).toHaveAttribute("aria-selected", "true");
  await expect(caseStudyIndex.getByRole("heading", { name: "Maruderm case study" })).toBeVisible();
  await expect(caseStudyIndex.getByRole("tabpanel").getByText("Case 1 / 1")).toBeVisible();
  await expect(caseStudyIndex.getByRole("button", { name: "Next case study" })).toBeDisabled();

  await allTab.click();
  await expect(caseStudyIndex.getByRole("tabpanel").getByText("Case 2 / 3")).toBeVisible();
  await allTab.press("ArrowRight");
  await expect(webTab).toBeFocused();
  await expect(webTab).toHaveAttribute("aria-selected", "true");

  await page.setViewportSize({ width: 320, height: 720 });
  await expect(caseStudyIndex.getByRole("heading", { name: "PayEm case study" })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    ),
  ).toBe(false);
});

test("navigates between the workspace pages and marks the active file", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/en");

  const workspacePages = page.getByRole("navigation", { name: "Workspace pages" });
  const homeTab = workspacePages.getByRole("link", { name: "home.tsx" });
  const workTab = workspacePages.getByRole("link", { name: "work.json" });
  const notesTab = workspacePages.getByRole("link", { name: "notes.md" });

  await expect(homeTab).toHaveAttribute("aria-current", "page");
  await expect(workTab).not.toHaveAttribute("aria-current");
  await expect(workspacePages.locator('[aria-current="page"]')).toHaveCount(1);
  await expect(workspacePages.locator("[data-workspace-tab-marker]")).toHaveCount(1);
  expect(
    await workspacePages.locator("[data-workspace-tab-marker]").evaluate((marker) => {
      const tab = marker.closest("[data-workspace-tab]");

      return Boolean(
        tab && getComputedStyle(marker).backgroundColor === getComputedStyle(tab).color,
      );
    }),
  ).toBe(true);

  const attentionSweep = await workspacePages.evaluate(
    (navigation) =>
      new Promise<{
        sequence: string[];
        semanticCurrent: string[];
        markerTabs: string[];
        timestamps: number[];
      }>((resolve, reject) => {
        const sequence: string[] = [];
        const semanticCurrent: string[] = [];
        const markerTabs: string[] = [];
        const timestamps: number[] = [];
        const timeout = window.setTimeout(() => {
          observer.disconnect();
          reject(new Error(`Timed out after observing: ${sequence.join(", ")}`));
        }, 5_000);

        const capture = () => {
          const attentionTab = navigation.querySelector('[data-attention-active="true"]');
          const attentionId = attentionTab?.getAttribute("data-workspace-tab");

          if (!attentionId || sequence.at(-1) === attentionId) return;

          sequence.push(attentionId);
          timestamps.push(performance.now());
          markerTabs.push(
            navigation
              .querySelector("[data-workspace-tab-marker]")
              ?.closest("[data-workspace-tab]")
              ?.getAttribute("data-workspace-tab") ?? "",
          );
          semanticCurrent.push(
            navigation.querySelector('[aria-current="page"]')?.getAttribute("data-workspace-tab") ??
              "",
          );

          if (sequence.length === 8) {
            window.clearTimeout(timeout);
            observer.disconnect();
            resolve({ sequence, semanticCurrent, markerTabs, timestamps });
          }
        };

        const observer = new MutationObserver(capture);
        observer.observe(navigation, {
          subtree: true,
          attributes: true,
          attributeFilter: ["data-attention-active"],
        });
        capture();
      }),
  );

  expect(attentionSweep.sequence).toEqual([
    "home",
    "work",
    "notes",
    "about",
    "ideas",
    "blog",
    "contact",
    "playground",
  ]);
  expect(attentionSweep.semanticCurrent).toEqual(Array(8).fill("home"));
  expect(attentionSweep.markerTabs).toEqual(attentionSweep.sequence);
  expect(attentionSweep.timestamps.at(-1)! - attentionSweep.timestamps[0]!).toBeLessThan(700);

  const attentionTabs = workspacePages.locator('[data-attention-active="true"]');
  await expect(attentionTabs).toHaveCount(0, { timeout: 1_000 });
  await expect(homeTab.locator("[data-workspace-tab-marker]")).toHaveCount(1);
  await page.waitForTimeout(7_000);
  await expect(attentionTabs).toHaveCount(0);
  await expect
    .poll(() => attentionTabs.count(), {
      timeout: 1_500,
      intervals: [50],
    })
    .toBe(1);

  await workTab.click();
  await expect(page).toHaveURL(/\/en\/work$/);
  await expect(page).toHaveTitle(/Work · PARRDUS-SOLUTIONS/);
  await expect(page.getByRole("heading", { level: 1, name: "Work" })).toBeVisible();
  await expect(page.getByText("PARRDUS-SOLUTIONS · Selected work")).toBeVisible();
  await expect(page.getByRole("group", { name: "Color theme" })).toBeVisible();
  await expect(workTab).toHaveAttribute("aria-current", "page");
  await expect(workspacePages.locator('[aria-current="page"]')).toHaveCount(1);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

  await notesTab.click();
  await expect(page).toHaveURL(/\/en\/notes$/);
  await expect(page).toHaveTitle(/Notes · PARRDUS-SOLUTIONS/);
  await expect(page.getByRole("heading", { level: 1, name: "Notes" })).toBeVisible();
  await expect(page.getByText("PARRDUS-SOLUTIONS · Writing queue")).toBeVisible();
  await expect(page.getByRole("group", { name: "Color theme" })).toBeVisible();
  await expect(notesTab).toHaveAttribute("aria-current", "page");
  await expect(workspacePages.locator('[aria-current="page"]')).toHaveCount(1);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

  await homeTab.click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(homeTab).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { level: 1, name: "System Atelier" })).toBeVisible();
});

test("disables the workspace tab pulse for reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");

  const workspacePages = page.getByRole("navigation", { name: "Workspace pages" });

  await expect(workspacePages).toHaveAttribute("data-attention-motion", "disabled");
  await expect(workspacePages.locator('[data-attention-active="true"]')).toHaveCount(0);
  await expect(workspacePages).toBeVisible();
  await expect(workspacePages.locator('[aria-current="page"]')).toHaveCount(1);
  await expect(workspacePages.locator("[data-workspace-tab-marker]")).toHaveCount(1);
  expect(
    await page
      .locator("[data-case-study-track]")
      .first()
      .evaluate((track) => Number.parseFloat(getComputedStyle(track).transitionDuration)),
  ).toBeLessThanOrEqual(0.001);
});

test("renders the five additional workspace pages and marks their tabs active", async ({
  page,
}) => {
  const addedPages = [
    { route: "/en/about", title: "About", tab: "about.tsx" },
    { route: "/en/ideas", title: "Ideas", tab: "ideas.md" },
    { route: "/en/blog", title: "Blog", tab: "blog.md" },
    { route: "/en/contact", title: "Contact", tab: "contact.tsx" },
    { route: "/en/playground", title: "Playground", tab: "playground.tsx" },
  ] as const;

  for (const { route, title, tab } of addedPages) {
    await page.goto(route);
    await revealWorkspaceNavigation(page);

    await expect(page).toHaveTitle(new RegExp(`${title} · PARRDUS-SOLUTIONS`));
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "Workspace pages" }).getByRole("link", { name: tab }),
    ).toHaveAttribute("aria-current", "page");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  }
});

test("switches and persists the selected palette", async ({ page }) => {
  await page.goto("/en");
  await page.waitForLoadState("networkidle");

  await expect(page.locator("html")).toHaveAttribute("data-palette", "atelier");
  await page.getByRole("button", { name: "Use Amber palette" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-palette", "amber");

  await revealWorkspaceNavigation(page);
  await page.getByRole("link", { name: "work.json" }).click();
  await expect(page).toHaveURL(/\/en\/work$/);
  await expect(page.locator("html")).toHaveAttribute("data-palette", "amber");
  await revealWorkspaceNavigation(page);
  await page.getByRole("link", { name: "home.tsx" }).click();
  await expect(page).toHaveURL(/\/en$/);

  await page.reload();

  await expect(page.locator("html")).toHaveAttribute("data-palette", "amber");
  await expect(page.getByRole("button", { name: "Use Amber palette" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("uses the requested logo source for dark and light palettes", async ({ page }) => {
  await page.goto("/en");
  await page.waitForLoadState("networkidle");

  await expect(page.locator(".brand-header-mark")).toHaveCSS(
    "background-image",
    /logo-light\.webp/,
  );

  await page.getByRole("button", { name: "Use Paper palette" }).click();

  await expect(page.locator(".brand-header-mark")).toHaveCSS("background-image", /logo-dark\.webp/);
});

test("keeps every workspace page and palette target usable at narrow widths", async ({ page }) => {
  for (const viewportWidth of [320, 375, 390] as const) {
    await page.setViewportSize({ width: viewportWidth, height: 720 });

    for (const route of workspaceRoutes) {
      await page.goto(route);
      await revealWorkspaceNavigation(page);

      const dimensions = await page
        .getByRole("button", { name: /palette$/ })
        .evaluateAll((buttons) =>
          buttons.map((button) => {
            const bounds = button.getBoundingClientRect();
            return { width: bounds.width, height: bounds.height };
          }),
        );
      const localeDimensions = await page
        .getByRole("navigation", { name: "Language" })
        .getByRole("link")
        .evaluateAll((links) =>
          links.map((link) => {
            const bounds = link.getBoundingClientRect();
            return { width: bounds.width, height: bounds.height };
          }),
        );
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      const navigationMeasurements = await page
        .getByRole("navigation", { name: "Workspace pages" })
        .evaluate((workspacePages) => {
          const navigationBounds = workspacePages.getBoundingClientRect();
          const links = Array.from(workspacePages.querySelectorAll("a"));

          return {
            overflows: workspacePages.scrollWidth > workspacePages.clientWidth,
            linksFit: links.every((link) => {
              const linkBounds = link.getBoundingClientRect();

              return (
                linkBounds.left >= navigationBounds.left &&
                linkBounds.right <= navigationBounds.right
              );
            }),
          };
        });

      expect(dimensions.every(({ width, height }) => width >= 44 && height >= 44)).toBe(true);
      expect(localeDimensions.every(({ width, height }) => width >= 44 && height >= 44)).toBe(true);
      expect(hasOverflow, `${route} overflows at ${viewportWidth}px`).toBe(false);
      expect(
        navigationMeasurements.overflows,
        `${route} workspace navigation overflows at ${viewportWidth}px`,
      ).toBe(false);
      expect(
        navigationMeasurements.linksFit,
        `${route} workspace links are clipped at ${viewportWidth}px`,
      ).toBe(true);
    }
  }
});

test("selects the first-visit locale from the browser and prefers a saved choice", async ({
  browser,
}) => {
  const browserLanguageContext = await browser.newContext({ locale: "uk-UA" });
  const browserLanguagePage = await browserLanguageContext.newPage();

  await browserLanguagePage.goto("http://127.0.0.1:3000/");
  await expect(browserLanguagePage).toHaveURL(/\/uk$/);
  await expect(browserLanguagePage.locator("html")).toHaveAttribute("lang", "uk");
  await expect(
    browserLanguagePage.getByRole("heading", { level: 1, name: "Системне ательє" }),
  ).toBeVisible();
  await browserLanguageContext.close();

  const russianLanguageContext = await browser.newContext({ locale: "ru-RU" });
  const russianLanguagePage = await russianLanguageContext.newPage();

  await russianLanguagePage.goto("http://127.0.0.1:3000/");
  await expect(russianLanguagePage).toHaveURL(/\/uk-ru$/);
  await expect(russianLanguagePage.locator("html")).toHaveAttribute("lang", "ru");
  await expect(
    russianLanguagePage.getByRole("heading", { level: 1, name: "Системное ателье" }),
  ).toBeVisible();
  await russianLanguageContext.close();

  const savedLocaleContext = await browser.newContext({ locale: "ru-RU" });
  await savedLocaleContext.addCookies([
    {
      name: "NEXT_LOCALE",
      value: "tr",
      domain: "127.0.0.1",
      path: "/",
    },
  ]);
  const savedLocalePage = await savedLocaleContext.newPage();

  await savedLocalePage.goto("http://127.0.0.1:3000/");
  await expect(savedLocalePage).toHaveURL(/\/tr$/);
  await expect(savedLocalePage.locator("html")).toHaveAttribute("lang", "tr");
  await expect(
    savedLocalePage.getByRole("heading", { level: 1, name: "Sistem Atölyesi" }),
  ).toBeVisible();
  await savedLocaleContext.close();
});

test("renders every supported locale and keeps workspace navigation in that locale", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });

  const locales = [
    {
      routeLocale: "en",
      documentLanguage: "en",
      heading: "System Atelier",
      heroHeading: "Complex systems, made legible.",
      caseStudyHeading: "Selected systems and responsibilities",
    },
    {
      routeLocale: "uk",
      documentLanguage: "uk",
      heading: "Системне ательє",
      heroHeading: "Складні системи — зрозуміло.",
      caseStudyHeading: "Вибрані системи та зони відповідальності",
    },
    {
      routeLocale: "tr",
      documentLanguage: "tr",
      heading: "Sistem Atölyesi",
      heroHeading: "Karmaşık sistemler, anlaşılır kılındı.",
      caseStudyHeading: "Seçili sistemler ve sorumluluklar",
    },
    {
      routeLocale: "uk-ru",
      documentLanguage: "ru",
      heading: "Системное ателье",
      heroHeading: "Сложные системы — понятно.",
      caseStudyHeading: "Выбранные системы и зоны ответственности",
    },
  ] as const;

  for (const { routeLocale, documentLanguage, heading, heroHeading, caseStudyHeading } of locales) {
    await page.goto(`/${routeLocale}`);

    await expect(page.locator("html")).toHaveAttribute("lang", documentLanguage);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: heroHeading })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: caseStudyHeading })).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      ),
      `/${routeLocale} overflows at 320px`,
    ).toBe(false);

    await revealWorkspaceNavigation(page);
    await page.getByRole("link", { name: "work.json" }).click();
    await expect(page).toHaveURL(new RegExp(`/${routeLocale}/work$`));
  }
});

test("uses a hamburger disclosure below the desktop tab breakpoint", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/en");

  const trigger = page.locator("[data-mobile-workspace-trigger]");
  const mobileMenu = page.locator("[data-mobile-workspace-menu]");
  const desktopNavigation = page.locator('[data-workspace-navigation="desktop"]');

  await expect(trigger).toBeVisible();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(mobileMenu).toBeHidden();
  await expect(desktopNavigation).toBeHidden();

  await trigger.click();

  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(mobileMenu).toBeVisible();
  await expect(mobileMenu.getByRole("link")).toHaveCount(8);
  await expect(mobileMenu.getByRole("link", { name: "home.tsx" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(page.locator('[data-attention-active="true"]')).toHaveCount(0);
  await expect(page.locator("[data-workspace-tab-marker]:visible")).toHaveCount(0);

  const homeLink = mobileMenu.getByRole("link", { name: "home.tsx" });
  const usesPaletteToken = (token: "--palette-accent" | "--palette-menu-dark") =>
    homeLink.evaluate((link, expectedToken) => {
      const probe = document.createElement("span");
      probe.style.color = `var(${expectedToken})`;
      document.body.append(probe);
      const matches = getComputedStyle(link).color === getComputedStyle(probe).color;
      probe.remove();

      return matches;
    }, token);

  for (const palette of ["Night", "Atelier", "Amber", "Slate"] as const) {
    await page.getByRole("button", { name: `Use ${palette} palette` }).click();
    await expect(page.locator("html")).toHaveAttribute("data-palette", palette.toLowerCase());
    await expect.poll(() => usesPaletteToken("--palette-menu-dark")).toBe(true);
  }

  await page.getByRole("button", { name: "Use Paper palette" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-palette", "paper");
  await expect.poll(() => usesPaletteToken("--palette-accent")).toBe(true);

  await mobileMenu.getByRole("link", { name: "work.json" }).focus();
  await page.keyboard.press("Escape");
  await expect(mobileMenu).toBeHidden();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();

  await trigger.click();
  await mobileMenu.getByRole("link", { name: "work.json" }).click();
  await expect(page).toHaveURL(/\/en\/work$/);
  await expect(page.locator("[data-mobile-workspace-trigger]")).toHaveAttribute(
    "aria-expanded",
    "false",
  );

  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(page.locator("[data-mobile-workspace-trigger]")).toBeHidden();
  await expect(page.locator('[data-workspace-navigation="desktop"]')).toBeVisible();
  expect(
    await page.locator("[data-workspace-tab-marker]").evaluate((marker) => {
      const tab = marker.closest("[data-workspace-tab]");

      return Boolean(
        tab && getComputedStyle(marker).backgroundColor === getComputedStyle(tab).color,
      );
    }),
  ).toBe(true);
});

test("shows only alternate locale flags and preserves the current workspace page", async ({
  page,
}) => {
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
  await expect(languageSwitcher.locator('[data-locale-flag="uk-ru"]')).toHaveCount(1);

  const customRussianFlag = languageSwitcher.locator('[data-locale-flag="uk-ru"]');
  await expect(customRussianFlag.locator("circle")).toHaveAttribute("fill", "#fff");
  await expect(customRussianFlag.locator("path").nth(0)).toHaveAttribute("stroke", "#ffd700");
  await expect(customRussianFlag.locator("path").nth(1)).toHaveAttribute("stroke", "#0057b7");

  await languageSwitcher.getByRole("link", { name: "Switch language to Türkçe" }).click();
  await expect(page).toHaveURL(/\/tr\/work$/);

  const turkishLanguageSwitcher = page.getByRole("navigation", { name: "Dil" });
  await expect(turkishLanguageSwitcher.getByRole("link")).toHaveCount(3);
  await expect(turkishLanguageSwitcher.getByRole("link", { name: /Türkçe/ })).toHaveCount(0);
  await expect(turkishLanguageSwitcher.getByRole("link", { name: /English/ })).toBeVisible();
  expect(rawScriptWarnings).toEqual([]);
});

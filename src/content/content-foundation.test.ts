import { describe, expect, it } from "vitest";
import {
  getAboutPageContent,
  getApproachPageContent,
  getCapabilitiesPageContent,
  getContactPageContent,
  getHomepageCaseStudiesContent,
  getHomepageHeroContent,
  getIndependentWorkPageContent,
  getInsightsPageContent,
  getLocaleSwitcherContent,
  getWorkspaceNavigationContent,
  getWorkspaceNavigationPageIds,
  getWorkspaceBlogRailContent,
} from "@/content/components";
import { interpolateContent } from "@/content/localization";
import {
  getPageDefinition,
  getPageLocaleContent,
  workspacePageIds,
  workspacePages,
} from "@/content/pages";
import { routing } from "@/i18n/routing";

describe("JSON content foundation", () => {
  it("registers one definition for every workspace page", () => {
    expect(workspacePages.map(({ id }) => id)).toEqual(workspacePageIds);
    expect(new Set(workspacePages.map(({ route }) => route)).size).toBe(workspacePages.length);
    expect(getPageDefinition("work")).toMatchObject({ route: "/work" });
  });

  it("drives every workspace navigation surface from one localized registry", () => {
    expect(getWorkspaceNavigationPageIds()).toEqual(workspacePageIds);
    expect(getWorkspaceNavigationContent("en").map(({ label }) => label)).toEqual([
      "Who am I?",
      "Projects",
      "Capabilities",
      "Approach",
      "Independent Work",
      "Insights",
      "About",
      "Contact",
    ]);
    expect(getWorkspaceNavigationContent("tr")[0]?.label).toBe("Ben Kimim?");
    expect(getWorkspaceNavigationContent("uk")[0]?.label).toBe("Про мене");
    expect(getWorkspaceNavigationContent("uk-ru")[0]?.label).toBe("Обо мне");
  });

  it("provides metadata and page-global content in every locale", () => {
    for (const pageId of workspacePageIds) {
      for (const locale of routing.locales) {
        const localized = getPageLocaleContent(pageId, locale);

        expect(localized.metadata.title).not.toHaveLength(0);
        expect(localized.metadata.description).not.toHaveLength(0);
        expect(localized.content.kicker).not.toHaveLength(0);
        expect(localized.content.title).not.toHaveLength(0);
        expect(localized.content.description).not.toHaveLength(0);
      }
    }
  });

  it("keeps text and configurable data together for text-bearing components", () => {
    const hero = getHomepageHeroContent("uk");
    const caseStudies = getHomepageCaseStudiesContent("tr");
    const writingRail = getWorkspaceBlogRailContent("en");

    expect(hero.content.titleAccent).toBe("системний мислитель.");
    expect(hero.content.story.slides).toHaveLength(3);
    expect(
      routing.locales.every(
        (locale) => getHomepageHeroContent(locale).content.story.slides.length === 3,
      ),
    ).toBe(true);
    expect(hero.data.factOrder).toContain("overallExperience");
    expect(hero.content.facts.overallExperience.value).toBe("20+ років");
    expect(hero.data.actions.primary.pageId).toBe("work");
    expect(hero.data.actions.secondary.pageId).toBe("capabilities");
    expect(caseStudies.content.categories.commerce).toBe("E-ticaret");
    expect(caseStudies.data.categories.map(({ id }) => id)).toEqual([
      "all",
      "web",
      "commerce",
      "ai",
    ]);
    expect(writingRail.posts.every(({ status }) => status === "Draft")).toBe(true);
    expect(JSON.stringify(writingRail)).not.toContain("Placeholder");
  });

  it("provides substantive localized content for every added workspace page", () => {
    for (const locale of routing.locales) {
      const about = getAboutPageContent(locale);
      const approach = getApproachPageContent(locale);
      const capabilities = getCapabilitiesPageContent(locale);
      const contact = getContactPageContent(locale);
      const independentWork = getIndependentWorkPageContent(locale);
      const insights = getInsightsPageContent(locale);

      expect(about.content.intro.length).toBeGreaterThanOrEqual(2);
      expect(about.data.factOrder.every((id) => Boolean(about.content.facts[id]))).toBe(true);
      expect(approach.phases).toHaveLength(5);
      expect(capabilities.areas).toHaveLength(6);
      expect(contact.engagements).toHaveLength(4);
      expect(
        independentWork.data.groupOrder.every((groupId) => {
          const group = independentWork.data.groups[groupId];
          if (!group || !independentWork.content.groups[groupId]) return false;

          return group.itemIds.every((itemId) => Boolean(independentWork.content.items[itemId]));
        }),
      ).toBe(true);
      expect(insights.data.postOrder).toHaveLength(5);
      expect(
        insights.data.postOrder.every((postId) => Boolean(insights.content.posts[postId]?.status)),
      ).toBe(true);
    }
  });

  it("interpolates component patterns without losing unknown placeholders", () => {
    const localeSwitcher = getLocaleSwitcherContent("en");

    expect(
      interpolateContent(localeSwitcher.switchTo, {
        language: localeSwitcher.languages.uk,
      }),
    ).toBe("Switch language to Українська");
    expect(interpolateContent("Case {current} / {total}", { current: 2 })).toBe("Case 2 / {total}");
  });
});

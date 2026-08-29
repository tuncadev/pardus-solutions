import { describe, expect, it } from "vitest";
import {
  getHomepageCaseStudiesContent,
  getHomepageHeroContent,
  getLocaleSwitcherContent,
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
    expect(getPageDefinition("work")).toMatchObject({ route: "/work", tabLabel: "work.json" });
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

    expect(hero.content.titleAccent).toBe("зрозуміло.");
    expect(hero.data.actions.primary.pageId).toBe("work");
    expect(caseStudies.content.categories.commerce).toBe("E-ticaret");
    expect(caseStudies.data.categories[0]?.caseIds).toHaveLength(3);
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

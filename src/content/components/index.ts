import homepageCaseStudiesJson from "@/content/components/homepage-case-studies.json";
import homepageHeroJson from "@/content/components/homepage-hero.json";
import localeSwitcherJson from "@/content/components/locale-switcher.json";
import paletteSwitcherJson from "@/content/components/palette-switcher.json";
import siteShellJson from "@/content/components/site-shell.json";
import systemThemeSwitcherJson from "@/content/components/system-theme-switcher.json";
import systemWelcomeJson from "@/content/components/system-welcome.json";
import workspaceBlogRailJson from "@/content/components/workspace-blog-rail.json";
import workspaceNavigationJson from "@/content/components/workspace-navigation.json";
import { getLocalizedContent, type LocalizedContent } from "@/content/localization";
import { getPageDefinition, type WorkspacePageId } from "@/content/pages";
import type { AppLocale } from "@/i18n/routing";
import type { PaletteId } from "@/lib/palettes";
import type { SystemThemeId } from "@/lib/system-themes";

type LocalizedDefinition<T> = {
  id: string;
  locales: LocalizedContent<T>;
};

export type SiteShellContent = {
  skipLink: string;
  workspaceNavigation: string;
  pageMenu: string;
  closeTab: string;
  ubuntuTopPanel: {
    activities: string;
    browserName: string;
  };
  appleDesktop: {
    dockLabel: string;
    ubuntuLauncherLabel: string;
    windowsTaskbarLabel: string;
    launcherShortcuts: string;
    windowsStart: string;
    safariApp: string;
    firefoxApp: string;
    edgeApp: string;
    minimizeSafari: string;
    minimizeFirefox: string;
    minimizeEdge: string;
    restoreSafari: string;
    restoreFirefox: string;
    restoreEdge: string;
    focusSafari: string;
    focusFirefox: string;
    focusEdge: string;
    safariMinimized: string;
    firefoxMinimized: string;
    edgeMinimized: string;
    safariRestored: string;
    firefoxRestored: string;
    edgeRestored: string;
    minimizeFinder: string;
    restoreFinder: string;
    restoreFiles: string;
    restoreExplorer: string;
    finderMinimized: string;
    filesMinimized: string;
    explorerMinimized: string;
    finderRestored: string;
    filesRestored: string;
    explorerRestored: string;
    minimizedFinderWindows: string;
    minimizedFilesWindows: string;
    minimizedExplorerWindows: string;
  };
};

export type LocaleSwitcherContent = {
  label: string;
  switchTo: string;
  languages: Record<AppLocale, string>;
};

export type PaletteSwitcherContent = {
  legend: string;
  usePalette: string;
  activePalette: string;
  palettes: Record<PaletteId, string>;
};

export type SystemThemeSwitcherContent = {
  legend: string;
  prompt: string;
  activeLabel: string;
  useLabel: string;
  unavailableLabel: string;
  systems: Record<SystemThemeId, string>;
};

export type SystemWelcomeContent = {
  eyebrow: string;
  dialogTitle: string;
  titleBefore: string;
  titleAfter: string;
  description: string;
  settingsLabel: string;
  rememberNote: string;
  chooseLabel: string;
  unavailableLabel: string;
  comingSoon: string;
  systems: Record<SystemThemeId, string>;
};

export type HomepageHeroFactId =
  | "born"
  | "locatedAt"
  | "latestPositions"
  | "overallExperience"
  | "favoriteStack"
  | "coreStack"
  | "aiOfChoice"
  | "passion";

export type WorkspaceNavigationContent = {
  labels: Record<WorkspacePageId, string>;
};

export type WorkspaceBlogRailContent = {
  eyebrow: string;
  title: string;
  description: string;
  posts: Array<{
    label: string;
    title: string;
    excerpt: string;
    status: string;
  }>;
};

export type WorkspaceNavigationItem = {
  id: WorkspacePageId;
  icon: string;
  label: string;
  href: ReturnType<typeof getPageDefinition>["route"];
};

type WorkspaceNavigationDefinition = LocalizedDefinition<WorkspaceNavigationContent> & {
  data: {
    items: Array<{ pageId: WorkspacePageId; icon: string }>;
  };
};

export type HomepageHeroContent = {
  windowTitle: string;
  eyebrow: string;
  titleLead: string;
  titleAccent: string;
  story: {
    carouselLabel: string;
    continueReading: string;
    restart: string;
    previous: string;
    position: string;
    slideLabel: string;
    slides: string[];
  };
  primaryAction: string;
  secondaryAction: string;
  taxonomy: string[];
  facts: Record<HomepageHeroFactId, { label: string; value: string }>;
};

type HomepageHeroDefinition = LocalizedDefinition<HomepageHeroContent> & {
  data: {
    actions: {
      primary: { pageId: WorkspacePageId };
      secondary: { pageId: WorkspacePageId };
    };
    factOrder: HomepageHeroFactId[];
    nonTranslatableFacts: HomepageHeroFactId[];
  };
};

export type HomepageCaseStudyCategoryId = "all" | "web" | "commerce" | "ai";
export type HomepageCaseStudyId = "payem" | "maruderm" | "pardusDesktop";
export type HomepageCaseStudyFactId = "primary" | "system" | "proof";

export type HomepageCaseStudiesContent = {
  windowTitle: string;
  eyebrow: string;
  title: string;
  description: string;
  tabsLabel: string;
  carouselLabel: string;
  previous: string;
  next: string;
  slideStatus: string;
  slideLabel: string;
  categories: Record<HomepageCaseStudyCategoryId, string>;
  cases: Record<
    HomepageCaseStudyId,
    {
      tag: string;
      title: string;
      summary: string;
      imageAlt: string;
      facts: Record<HomepageCaseStudyFactId, { label: string; value: string }>;
    }
  >;
};

type HomepageCaseStudiesDefinition = LocalizedDefinition<HomepageCaseStudiesContent> & {
  data: {
    categories: Array<{
      id: HomepageCaseStudyCategoryId;
      caseIds: HomepageCaseStudyId[];
    }>;
    cases: Array<{
      id: HomepageCaseStudyId;
      image: { src: string; width: number; height: number };
    }>;
    factOrder: HomepageCaseStudyFactId[];
    nonTranslatableFacts: HomepageCaseStudyFactId[];
  };
};

const siteShellDefinition = siteShellJson as LocalizedDefinition<SiteShellContent>;
const localeSwitcherDefinition = localeSwitcherJson as LocalizedDefinition<LocaleSwitcherContent>;
const paletteSwitcherDefinition =
  paletteSwitcherJson as LocalizedDefinition<PaletteSwitcherContent>;
const systemThemeSwitcherDefinition =
  systemThemeSwitcherJson as LocalizedDefinition<SystemThemeSwitcherContent>;
const systemWelcomeDefinition = systemWelcomeJson as LocalizedDefinition<SystemWelcomeContent>;
const workspaceBlogRailDefinition =
  workspaceBlogRailJson as LocalizedDefinition<WorkspaceBlogRailContent>;
const workspaceNavigationDefinition = workspaceNavigationJson as WorkspaceNavigationDefinition;
const homepageHeroDefinition = homepageHeroJson as HomepageHeroDefinition;
const homepageCaseStudiesDefinition = homepageCaseStudiesJson as HomepageCaseStudiesDefinition;

export function getSiteShellContent(locale: AppLocale) {
  return getLocalizedContent(siteShellDefinition.locales, locale);
}

export function getLocaleSwitcherContent(locale: AppLocale) {
  return getLocalizedContent(localeSwitcherDefinition.locales, locale);
}

export function getPaletteSwitcherContent(locale: AppLocale) {
  return getLocalizedContent(paletteSwitcherDefinition.locales, locale);
}

export function getSystemThemeSwitcherContent(locale: AppLocale) {
  return getLocalizedContent(systemThemeSwitcherDefinition.locales, locale);
}

export function getSystemWelcomeContent(locale: AppLocale) {
  return getLocalizedContent(systemWelcomeDefinition.locales, locale);
}

export function getWorkspaceBlogRailContent(locale: AppLocale) {
  return getLocalizedContent(workspaceBlogRailDefinition.locales, locale);
}

export function getWorkspaceNavigationContent(locale: AppLocale) {
  const content = getLocalizedContent(workspaceNavigationDefinition.locales, locale);

  return workspaceNavigationDefinition.data.items.map(({ pageId, icon }) => ({
    id: pageId,
    icon,
    label: content.labels[pageId],
    href: getPageDefinition(pageId).route,
  }));
}

export function getWorkspaceNavigationPageIds() {
  return workspaceNavigationDefinition.data.items.map(({ pageId }) => pageId);
}

export function getHomepageHeroContent(locale: AppLocale) {
  return {
    content: getLocalizedContent(homepageHeroDefinition.locales, locale),
    data: homepageHeroDefinition.data,
  };
}

export function getHomepageCaseStudiesContent(locale: AppLocale) {
  return {
    content: getLocalizedContent(homepageCaseStudiesDefinition.locales, locale),
    data: homepageCaseStudiesDefinition.data,
  };
}

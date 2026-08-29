import aboutJson from "@/content/pages/about.json";
import blogJson from "@/content/pages/blog.json";
import contactJson from "@/content/pages/contact.json";
import homeJson from "@/content/pages/home.json";
import ideasJson from "@/content/pages/ideas.json";
import notesJson from "@/content/pages/notes.json";
import playgroundJson from "@/content/pages/playground.json";
import workJson from "@/content/pages/work.json";
import { getLocalizedContent, type LocalizedContent } from "@/content/localization";
import type { AppPathname } from "@/i18n/metadata";
import type { AppLocale } from "@/i18n/routing";

export const workspacePageIds = [
  "home",
  "work",
  "notes",
  "about",
  "ideas",
  "blog",
  "contact",
  "playground",
] as const;

export const additionalWorkspacePageIds = [
  "about",
  "ideas",
  "blog",
  "contact",
  "playground",
] as const;

export type WorkspacePageId = (typeof workspacePageIds)[number];
export type AdditionalWorkspacePageId = (typeof additionalWorkspacePageIds)[number];

export type PageMetadataContent = {
  title: string;
  description: string;
};

export type PageGlobalContent = {
  kicker: string;
  title: string;
  description: string;
};

export type PageLocaleContent = {
  metadata: PageMetadataContent;
  content: PageGlobalContent;
};

export type PageDefinition = {
  id: WorkspacePageId;
  route: AppPathname;
  tabLabel: string;
  locales: LocalizedContent<PageLocaleContent>;
};

const pageDefinitions = {
  home: homeJson,
  work: workJson,
  notes: notesJson,
  about: aboutJson,
  ideas: ideasJson,
  blog: blogJson,
  contact: contactJson,
  playground: playgroundJson,
} as unknown as Record<WorkspacePageId, PageDefinition>;

export const workspacePages = workspacePageIds.map((id) => pageDefinitions[id]);

export function isWorkspacePageId(value: string): value is WorkspacePageId {
  return workspacePageIds.some((pageId) => pageId === value);
}

export function isAdditionalWorkspacePageId(value: string): value is AdditionalWorkspacePageId {
  return additionalWorkspacePageIds.some((pageId) => pageId === value);
}

export function getPageDefinition(id: WorkspacePageId): PageDefinition {
  return pageDefinitions[id];
}

export function getPageLocaleContent(id: WorkspacePageId, locale: AppLocale): PageLocaleContent {
  return getLocalizedContent(pageDefinitions[id].locales, locale);
}

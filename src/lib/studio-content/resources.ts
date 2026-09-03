export const studioContentGroups = ["portfolio", "pages", "interface"] as const;
export type StudioContentGroup = (typeof studioContentGroups)[number];

export type StudioContentResource = {
  id: string;
  label: string;
  description: string;
  group: StudioContentGroup;
  relativePath: string;
  previewPath: string;
};

export const studioContentResources: StudioContentResource[] = [
  {
    id: "homepage-hero",
    label: "Profile & hero",
    description: "Headline, introduction, actions, taxonomy, and personal facts.",
    group: "portfolio",
    relativePath: "components/homepage-hero.json",
    previewPath: "/en",
  },
  {
    id: "homepage-case-studies",
    label: "Homepage case studies",
    description: "Selected Work section copy, controls, empty state, and category labels.",
    group: "portfolio",
    relativePath: "components/homepage-case-studies.json",
    previewPath: "/en/work",
  },
  {
    id: "workspace-navigation",
    label: "Workspace navigation",
    description: "Names shown in tabs, menus, folders, and system launchers.",
    group: "portfolio",
    relativePath: "components/workspace-navigation.json",
    previewPath: "/en",
  },
  ...(
    [
      ["home", "Who am I?", "/en"],
      ["work", "Work page", "/en/work"],
      ["notes", "Notes page", "/en/notes"],
      ["about", "About page", "/en/about"],
      ["ideas", "Ideas page", "/en/ideas"],
      ["blog", "Blog page", "/en/blog"],
      ["contact", "Contact page", "/en/contact"],
      ["playground", "Playground page", "/en/playground"],
    ] as const
  ).map(([id, label, previewPath]) => ({
    id: `page-${id}`,
    label,
    description: "Metadata, page heading, kicker, and page description.",
    group: "pages" as const,
    relativePath: `pages/${id}.json`,
    previewPath,
  })),
  {
    id: "interface-site-shell",
    label: "Browser & desktop messages",
    description: "Navigation, tab, browser, launcher, and window status messages.",
    group: "interface",
    relativePath: "components/site-shell.json",
    previewPath: "/en",
  },
  {
    id: "interface-system-welcome",
    label: "Welcome screen",
    description: "First-visit system-choice dialog and supporting guidance.",
    group: "interface",
    relativePath: "components/system-welcome.json",
    previewPath: "/en",
  },
  {
    id: "interface-system-theme",
    label: "System style switcher",
    description: "Apple, Ubuntu, and Windows selector labels and states.",
    group: "interface",
    relativePath: "components/system-theme-switcher.json",
    previewPath: "/en",
  },
  {
    id: "interface-palette",
    label: "Color palette switcher",
    description: "Palette names, control labels, and active-state messages.",
    group: "interface",
    relativePath: "components/palette-switcher.json",
    previewPath: "/en",
  },
  {
    id: "interface-locale",
    label: "Language switcher",
    description: "Language names and language-switching labels.",
    group: "interface",
    relativePath: "components/locale-switcher.json",
    previewPath: "/en",
  },
  {
    id: "interface-studio",
    label: "Studio interface",
    description: "Labels and guidance used by this administration workspace.",
    group: "interface",
    relativePath: "components/studio.json",
    previewPath: "/studio",
  },
];

export type StudioContentResourceId = (typeof studioContentResources)[number]["id"];

export function getStudioContentResource(id: string) {
  return studioContentResources.find((resource) => resource.id === id);
}

export const additionalWorkspacePageIds = [
  "about",
  "ideas",
  "blog",
  "contact",
  "playground",
] as const;

export type AdditionalWorkspacePageId = (typeof additionalWorkspacePageIds)[number];

export const siteConfig = {
  brandName: "PARRDUS-SOLUTIONS",
  title: "PARRDUS-SOLUTIONS — Systems portfolio",
  description: "Selected web platforms, commerce systems, AI products, and technical notes.",
  workspacePages: [
    {
      id: "home",
      tabLabel: "home.tsx",
      href: "/",
    },
    {
      id: "work",
      tabLabel: "work.json",
      href: "/work",
    },
    {
      id: "notes",
      tabLabel: "notes.md",
      href: "/notes",
    },
    {
      id: "about",
      tabLabel: "about.tsx",
      href: "/about",
    },
    {
      id: "ideas",
      tabLabel: "ideas.md",
      href: "/ideas",
    },
    {
      id: "blog",
      tabLabel: "blog.md",
      href: "/blog",
    },
    {
      id: "contact",
      tabLabel: "contact.tsx",
      href: "/contact",
    },
    {
      id: "playground",
      tabLabel: "playground.tsx",
      href: "/playground",
    },
  ],
} as const;

export type WorkspacePageId = (typeof siteConfig.workspacePages)[number]["id"];

export function isAdditionalWorkspacePageId(value: string): value is AdditionalWorkspacePageId {
  return additionalWorkspacePageIds.some((pageId) => pageId === value);
}

export function getWorkspacePage(id: WorkspacePageId) {
  const page = siteConfig.workspacePages.find((workspacePage) => workspacePage.id === id);

  if (!page) throw new Error(`Unknown workspace page: ${id}`);

  return page;
}

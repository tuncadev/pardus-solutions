"use client";

import { getPageDefinition, workspacePages, type WorkspacePageId } from "@/content/pages";
import { useWorkspaceTabs } from "@/components/ui/workspace-tabs-provider";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

const pageIcons: Record<WorkspacePageId, string> = {
  home: "⌂",
  work: "▣",
  notes: "✎",
  about: "ⓘ",
  ideas: "◇",
  blog: "¶",
  contact: "@",
  playground: "◈",
};

type WorkspaceSidebarProps = {
  activePage: WorkspacePageId;
  label: string;
  details?: readonly string[];
};

export function WorkspaceSidebar({ activePage, label, details }: WorkspaceSidebarProps) {
  const {
    actions: { openTab },
  } = useWorkspaceTabs();

  return (
    <nav aria-label={label} className="p-3 font-sans text-xs">
      <div className="grid gap-1">
        {workspacePages.map((page) => {
          const isCurrent = page.id === activePage;

          return (
            <Link
              key={page.id}
              href={page.route}
              onClick={() => openTab(page.id)}
              aria-current={isCurrent ? "page" : undefined}
              className={cn(
                "text-muted hover:bg-surface-raised focus-visible:outline-focus flex min-h-9 items-center gap-2 rounded-lg px-3 focus-visible:outline-3 focus-visible:outline-offset-1",
                isCurrent && "bg-surface-raised text-foreground",
              )}
            >
              <span className="text-[#6da9d0]" aria-hidden="true">
                {pageIcons[page.id]}
              </span>
              <span translate="no">{getPageDefinition(page.id).tabLabel}</span>
            </Link>
          );
        })}
      </div>

      {details?.length ? (
        <div className="border-line text-quiet mt-5 grid gap-1 border-t pt-4 font-mono text-[0.625rem] tracking-[0.05em] uppercase">
          {details.map((detail) => (
            <span key={detail} className="px-3">
              {detail}
            </span>
          ))}
        </div>
      ) : null}
    </nav>
  );
}

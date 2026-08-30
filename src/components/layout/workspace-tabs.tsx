"use client";

import { useRef } from "react";
import { workspacePages, type WorkspacePageId } from "@/content/pages";
import { useWorkspaceTabs } from "@/components/ui/workspace-tabs-provider";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

type WorkspaceTabsProps = {
  activeTab: WorkspacePageId;
  closeLabel: string;
  label: string;
};

function getTabIcon(label: string) {
  if (label.endsWith(".json")) return "{}";
  if (label.endsWith(".md")) return "#";
  return label.charAt(0).toUpperCase();
}

export function WorkspaceTabs({ activeTab, closeLabel, label }: WorkspaceTabsProps) {
  const navigationRef = useRef<HTMLElement>(null);
  const {
    state: { openTabIds },
    actions: { closeTab },
  } = useWorkspaceTabs();
  const openTabs = workspacePages.filter((tab) => openTabIds.has(tab.id));

  const closeWorkspaceTab = (pageId: WorkspacePageId, tabIndex: number) => {
    closeTab(pageId);
    requestAnimationFrame(() => {
      const remainingTabs = navigationRef.current?.querySelectorAll<HTMLElement>(
        "[data-workspace-tab-link]",
      );
      const nextTab = remainingTabs?.item(Math.min(tabIndex, remainingTabs.length - 1));

      (nextTab || navigationRef.current)?.focus();
    });
  };

  return (
    <nav
      ref={navigationRef}
      aria-label={label}
      tabIndex={-1}
      translate="no"
      data-workspace-navigation="safari"
      data-browser-tab-strip
      className="safari-tab-strip bg-system-chrome flex min-h-11 gap-1 overflow-x-auto border-t border-black/10 px-2 py-1.5"
    >
      {openTabs.map((tab, tabIndex) => {
        const isActive = tab.id === activeTab;

        return (
          <div
            key={tab.id}
            data-workspace-tab={tab.id}
            data-active={isActive}
            className={cn(
              "grid min-h-8 min-w-32 flex-1 grid-cols-[minmax(0,1fr)_2rem] items-center rounded-[0.6rem] border border-black/10 bg-white/25 text-[0.6875rem] text-[var(--system-chrome-muted)] shadow-[inset_0_1px_rgb(255_255_255/45%)] transition-colors duration-150 hover:bg-white/55 motion-reduce:transition-none sm:min-w-36",
              isActive &&
                "bg-white/85 text-[var(--system-chrome-text)] shadow-[0_1px_3px_rgb(0_0_0/13%),inset_0_1px_rgb(255_255_255/80%)]",
            )}
          >
            <Link
              href={tab.route}
              data-workspace-tab-link
              aria-current={isActive ? "page" : undefined}
              className="focus-visible:outline-focus grid min-h-8 min-w-0 grid-cols-[1.25rem_minmax(0,1fr)] items-center gap-1.5 rounded-l-[0.55rem] pl-2 focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-offset-1"
            >
              <span className="grid size-4.5 place-items-center rounded-[0.3rem] bg-[#23313e] font-mono text-[0.45rem] font-bold text-[#e7d18f]">
                {getTabIcon(tab.tabLabel)}
              </span>
              <span className="truncate">{tab.tabLabel}</span>
            </Link>
            <button
              type="button"
              aria-label={closeLabel.replace("{tab}", tab.tabLabel)}
              data-workspace-tab-close={tab.id}
              onClick={() => closeWorkspaceTab(tab.id, tabIndex)}
              className="focus-visible:outline-focus grid size-8 place-items-center rounded-[0.45rem] text-center text-xs text-[#7c8388] transition-colors hover:bg-black/10 hover:text-[var(--system-chrome-text)] focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-offset-1 motion-reduce:transition-none"
            >
              ×
            </button>
          </div>
        );
      })}
    </nav>
  );
}

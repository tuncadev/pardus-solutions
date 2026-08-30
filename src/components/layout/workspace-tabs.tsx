import { workspacePages, type WorkspacePageId } from "@/content/pages";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

type WorkspaceTabsProps = {
  activeTab: WorkspacePageId;
  label: string;
};

function getTabIcon(label: string) {
  if (label.endsWith(".json")) return "{}";
  if (label.endsWith(".md")) return "#";
  return label.charAt(0).toUpperCase();
}

export function WorkspaceTabs({ activeTab, label }: WorkspaceTabsProps) {
  return (
    <nav
      aria-label={label}
      translate="no"
      data-workspace-navigation="safari"
      data-browser-tab-strip
      className="safari-tab-strip bg-system-chrome flex min-h-11 gap-1 overflow-x-auto border-t border-black/10 px-2 py-1.5"
    >
      {workspacePages.map((tab) => {
        const isActive = tab.id === activeTab;

        return (
          <Link
            key={tab.id}
            href={tab.route}
            data-workspace-tab={tab.id}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "focus-visible:outline-focus grid min-h-8 min-w-32 flex-1 grid-cols-[1.25rem_minmax(0,1fr)_1rem] items-center gap-1.5 rounded-[0.6rem] border border-black/10 bg-white/25 px-2 text-[0.6875rem] text-[var(--system-chrome-muted)] shadow-[inset_0_1px_rgb(255_255_255/45%)] transition-colors duration-150 hover:bg-white/55 focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-offset-1 motion-reduce:transition-none sm:min-w-36",
              isActive &&
                "bg-white/85 text-[var(--system-chrome-text)] shadow-[0_1px_3px_rgb(0_0_0/13%),inset_0_1px_rgb(255_255_255/80%)]",
            )}
          >
            <span className="grid size-4.5 place-items-center rounded-[0.3rem] bg-[#23313e] font-mono text-[0.45rem] font-bold text-[#e7d18f]">
              {getTabIcon(tab.tabLabel)}
            </span>
            <span className="truncate">{tab.tabLabel}</span>
            <span aria-hidden="true" className="text-center text-xs text-[#7c8388]">
              ×
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

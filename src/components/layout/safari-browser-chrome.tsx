import { WorkspaceTabs } from "@/components/layout/workspace-tabs";
import type { LocaleSwitcherMessages } from "@/components/ui/locale-switcher";
import { LocaleSwitcher } from "@/components/ui/locale-switcher";
import type { PaletteSwitcherMessages } from "@/components/ui/palette-switcher";
import { PaletteSwitcher } from "@/components/ui/palette-switcher";
import type { SystemThemeSwitcherMessages } from "@/components/ui/system-theme-switcher";
import { SystemThemeSwitcher } from "@/components/ui/system-theme-switcher";
import { SafariMinimizeButton } from "@/components/ui/safari-minimize-button";
import { EdgeMark } from "@/components/ui/edge-mark";
import { FirefoxMark } from "@/components/ui/firefox-mark";
import { WindowsBrowserControls } from "@/components/ui/windows-browser-controls";
import { WindowControls } from "@/components/ui/window-controls";
import { UbuntuBrowserControls } from "@/components/ui/ubuntu-browser-controls";
import { getPageDefinition, type WorkspacePageId } from "@/content/pages";
import { siteConfig } from "@/content/site";
import type { WorkspaceNavigationItem } from "@/content/components";
import type { AppLocale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";

type SafariBrowserChromeProps = {
  activeTab: WorkspacePageId;
  closeTabLabel: string;
  navigationLabel: string;
  currentLocale: AppLocale;
  localeMessages: LocaleSwitcherMessages;
  paletteMessages: PaletteSwitcherMessages;
  systemThemeMessages: SystemThemeSwitcherMessages;
  navigationItems: WorkspaceNavigationItem[];
};

export function SafariBrowserChrome({
  activeTab,
  closeTabLabel,
  navigationLabel,
  currentLocale,
  localeMessages,
  paletteMessages,
  systemThemeMessages,
  navigationItems,
}: SafariBrowserChromeProps) {
  const currentPage = getPageDefinition(activeTab);
  const addressPath = currentPage.route === "/" ? "" : currentPage.route;

  return (
    <div data-browser-chrome className="workspace-header text-[var(--system-chrome-text)]">
      <div className="browser-primary-toolbar bg-system-chrome grid min-h-14 grid-cols-[5.25rem_minmax(0,1fr)_3rem] items-center gap-2 px-3 sm:grid-cols-[9rem_minmax(18rem,34rem)_9rem] sm:gap-4 sm:px-4">
        <div data-apple-browser-controls className="flex items-center gap-3">
          <WindowControls minimizeControl={<SafariMinimizeButton />} />
          <span className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
            <span className="bg-system-chrome-raised grid size-8 place-items-center rounded-lg border border-black/10 text-lg">
              ‹
            </span>
            <span className="bg-system-chrome-raised grid size-8 place-items-center rounded-lg border border-black/10 text-lg">
              ›
            </span>
          </span>
        </div>

        <div data-ubuntu-browser-leading className="items-center gap-1">
          <FirefoxMark className="mr-1 size-6 shrink-0" />
          <span
            aria-hidden="true"
            className="grid size-8 place-items-center rounded-lg text-lg hover:bg-black/7"
          >
            ‹
          </span>
          <span
            aria-hidden="true"
            className="hidden size-8 place-items-center rounded-lg text-lg hover:bg-black/7 sm:grid"
          >
            ›
          </span>
          <span
            aria-hidden="true"
            className="hidden size-8 place-items-center rounded-lg text-sm hover:bg-black/7 sm:grid"
          >
            ↻
          </span>
        </div>

        <div data-windows-browser-leading className="items-center gap-1">
          <EdgeMark className="mr-1 size-7 shrink-0" />
          <span aria-hidden="true" className="grid size-8 place-items-center rounded-lg text-lg">
            ←
          </span>
          <span
            aria-hidden="true"
            className="hidden size-8 place-items-center rounded-lg text-lg sm:grid"
          >
            →
          </span>
          <span
            aria-hidden="true"
            className="hidden size-8 place-items-center rounded-lg text-sm sm:grid"
          >
            ↻
          </span>
        </div>

        <div className="bg-system-address mx-auto flex min-h-9 w-full min-w-0 items-center justify-center gap-2 rounded-xl border border-black/10 px-3 text-center text-xs shadow-[inset_0_1px_2px_rgb(0_0_0/4%)]">
          <svg
            viewBox="0 0 24 24"
            className="size-3.5 shrink-0 fill-none stroke-current"
            aria-hidden="true"
          >
            <path
              d="M8.7 10.9V8.7a3.3 3.3 0 0 1 6.6 0v2.2m-8.2 0h9.8v7.6H7.1z"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.7"
            />
          </svg>
          <span className="truncate">pardus.solutions{addressPath}</span>
        </div>

        <span data-apple-browser-new-tab className="flex justify-end" aria-hidden="true">
          <span className="bg-system-chrome-raised grid size-8 place-items-center rounded-lg border border-black/10 text-lg">
            ＋
          </span>
        </span>

        <UbuntuBrowserControls />
        <WindowsBrowserControls />
      </div>

      <WorkspaceTabs
        activeTab={activeTab}
        closeLabel={closeTabLabel}
        label={navigationLabel}
        items={navigationItems}
      />

      <div className="bg-system-chrome-soft border-t border-black/10 px-3 py-2 sm:px-4">
        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center justify-between gap-3 sm:justify-start">
            <Link
              href="/"
              translate="no"
              aria-label={siteConfig.brandName}
              className="focus-visible:outline-focus inline-flex min-h-11 min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-3 focus-visible:outline-offset-2"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#23313e]">
                <span aria-hidden="true" className="brand-header-mark scale-75" />
              </span>
              <span className="min-w-0 truncate font-sans text-xs font-semibold tracking-[0.025em]">
                {siteConfig.brandName}
              </span>
            </Link>
            <LocaleSwitcher
              currentLocale={currentLocale}
              href={currentPage.route}
              messages={localeMessages}
            />
          </div>

          <div className="safari-appearance-controls -mx-1 flex min-w-0 items-center justify-end gap-1 overflow-x-auto px-1 pb-1 sm:mx-0 sm:overflow-visible sm:pb-0">
            <SystemThemeSwitcher messages={systemThemeMessages} />
            <span className="mx-1 h-7 w-px shrink-0 bg-black/15" aria-hidden="true" />
            <PaletteSwitcher messages={paletteMessages} />
          </div>
        </div>
      </div>
    </div>
  );
}

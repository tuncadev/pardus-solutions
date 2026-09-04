import { LocaleSwitcher, type LocaleSwitcherMessages } from "@/components/ui/locale-switcher";
import { PaletteSwitcher, type PaletteSwitcherMessages } from "@/components/ui/palette-switcher";
import {
  SystemThemeSwitcher,
  type SystemThemeSwitcherMessages,
} from "@/components/ui/system-theme-switcher";
import { getPageDefinition, type WorkspacePageId } from "@/content/pages";
import { siteConfig } from "@/content/site";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";

type WorkspaceToolbarProps = {
  activePage: WorkspacePageId;
  currentLocale: AppLocale;
  localeMessages: LocaleSwitcherMessages;
  paletteMessages: PaletteSwitcherMessages;
  systemThemeMessages: SystemThemeSwitcherMessages;
};

export function WorkspaceToolbar({
  activePage,
  currentLocale,
  localeMessages,
  paletteMessages,
  systemThemeMessages,
}: WorkspaceToolbarProps) {
  const currentPage = getPageDefinition(activePage);

  return (
    <header
      data-workspace-toolbar
      className="border-line-strong shadow-finder flex min-w-0 flex-col gap-2 rounded-xl border bg-[color-mix(in_srgb,var(--system-chrome)_82%,transparent)] px-3 py-2 text-[var(--system-chrome-text)] backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:px-4"
    >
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

      <div className="workspace-appearance-controls -mx-1 flex min-w-0 items-center justify-end gap-1 overflow-x-auto px-1 pb-1 sm:mx-0 sm:overflow-visible sm:pb-0">
        <SystemThemeSwitcher messages={systemThemeMessages} />
        <span className="mx-1 h-7 w-px shrink-0 bg-black/15" aria-hidden="true" />
        <PaletteSwitcher messages={paletteMessages} />
      </div>
    </header>
  );
}

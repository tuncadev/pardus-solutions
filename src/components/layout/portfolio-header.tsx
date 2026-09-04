import type { LocaleSwitcherMessages } from "@/components/ui/locale-switcher";
import { LocaleSwitcher } from "@/components/ui/locale-switcher";
import type { PaletteSwitcherMessages } from "@/components/ui/palette-switcher";
import { PaletteSwitcher } from "@/components/ui/palette-switcher";
import type { WorkspaceNavigationItem } from "@/content/components";
import type { WorkspacePageId } from "@/content/pages";
import { siteConfig } from "@/content/site";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/cn";

type PortfolioHeaderProps = {
  activePage: WorkspacePageId;
  currentLocale: AppLocale;
  localeMessages: LocaleSwitcherMessages;
  navigationItems: WorkspaceNavigationItem[];
  navigationLabel: string;
  paletteMessages: PaletteSwitcherMessages;
};

export function PortfolioHeader({
  activePage,
  currentLocale,
  localeMessages,
  navigationItems,
  navigationLabel,
  paletteMessages,
}: PortfolioHeaderProps) {
  return (
    <header data-portfolio-header className="border-line border-b">
      <div className="max-w-shell px-page-gutter mx-auto grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-4 sm:flex sm:justify-between sm:py-5">
        <Link
          href="/"
          aria-label={siteConfig.brandName}
          className="focus-visible:outline-focus flex min-w-0 items-center gap-3 focus-visible:outline-3 focus-visible:outline-offset-4"
        >
          <span aria-hidden="true" className="brand-header-mark shrink-0" />
          <span
            translate="no"
            className="brand-name hidden truncate font-mono text-[0.6875rem] font-semibold tracking-[0.12em] uppercase min-[420px]:inline sm:text-xs"
          >
            {siteConfig.brandName}
          </span>
        </Link>

        <div className="contents sm:flex sm:shrink-0 sm:items-center sm:gap-2">
          <div className="justify-self-end">
            <LocaleSwitcher
              currentLocale={currentLocale}
              href={navigationItems.find((item) => item.id === activePage)?.href.pathname ?? "/"}
              messages={localeMessages}
            />
          </div>
          <span aria-hidden="true" className="bg-line hidden h-6 w-px sm:block" />
          <div className="col-span-2 justify-self-end">
            <PaletteSwitcher messages={paletteMessages} />
          </div>
        </div>
      </div>

      <nav
        aria-label={navigationLabel}
        className="portfolio-index max-w-shell px-page-gutter mx-auto overflow-x-auto"
      >
        <ol className="border-line flex min-w-max border-x">
          {navigationItems.map((page, index) => {
            const isCurrent = page.id === activePage;

            return (
              <li key={page.id} className="border-line border-r last:border-r-0">
                <Link
                  href={page.href.pathname}
                  aria-current={isCurrent ? "page" : undefined}
                  data-portfolio-navigation-link={page.id}
                  className={cn(
                    "group focus-visible:outline-focus relative flex min-h-14 items-center gap-3 px-4 text-sm transition-colors duration-150 focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-offset-[-3px] motion-reduce:transition-none sm:min-h-16 sm:px-5",
                    isCurrent
                      ? "bg-surface text-foreground"
                      : "text-muted hover:bg-surface hover:text-foreground",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "font-mono text-[0.625rem] tracking-[0.08em]",
                      isCurrent ? "text-accent" : "text-quiet group-hover:text-accent",
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="font-medium whitespace-nowrap">{page.label}</span>
                  {isCurrent ? (
                    <span
                      aria-hidden="true"
                      className="bg-accent absolute inset-x-0 bottom-0 h-0.5"
                    />
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>
    </header>
  );
}

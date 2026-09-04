import type { ReactNode } from "react";
import { PortfolioHeader } from "@/components/layout/portfolio-header";
import type { LocaleSwitcherMessages } from "@/components/ui/locale-switcher";
import type { PaletteSwitcherMessages } from "@/components/ui/palette-switcher";
import {
  getLocaleSwitcherContent,
  getPaletteSwitcherContent,
  getSiteShellContent,
  getWorkspaceNavigationContent,
} from "@/content/components";
import { interpolateContent } from "@/content/localization";
import { getPageLocaleContent, type WorkspacePageId } from "@/content/pages";
import { siteConfig } from "@/content/site";
import { routing } from "@/i18n/routing";
import type { AppLocale } from "@/i18n/routing";
import { palettes } from "@/lib/palettes";

type SiteShellProps = {
  activeTab: WorkspacePageId;
  locale: AppLocale;
  children?: ReactNode;
};

export function SiteShell({ activeTab, locale: currentLocale, children }: SiteShellProps) {
  const pageContent = getPageLocaleContent(activeTab, currentLocale).content;
  const shellContent = getSiteShellContent(currentLocale);
  const localeSwitcherContent = getLocaleSwitcherContent(currentLocale);
  const paletteSwitcherContent = getPaletteSwitcherContent(currentLocale);
  const workspaceNavigation = getWorkspaceNavigationContent(currentLocale);
  const localeMessages = {
    label: localeSwitcherContent.label,
    switchLabels: Object.fromEntries(
      routing.locales.map((locale) => {
        const language = localeSwitcherContent.languages[locale];

        return [locale, interpolateContent(localeSwitcherContent.switchTo, { language })];
      }),
    ),
  } as LocaleSwitcherMessages;
  const paletteMessages = {
    legend: paletteSwitcherContent.legend,
    palettes: Object.fromEntries(
      palettes.map((palette) => {
        const label = paletteSwitcherContent.palettes[palette.id];

        return [
          palette.id,
          {
            label,
            useLabel: interpolateContent(paletteSwitcherContent.usePalette, { palette: label }),
            activeLabel: interpolateContent(paletteSwitcherContent.activePalette, {
              palette: label,
            }),
          },
        ];
      }),
    ),
  } as PaletteSwitcherMessages;
  const currentNavigationLabel =
    workspaceNavigation.find((item) => item.id === activeTab)?.label ?? pageContent.title;
  const currentPageNumber = workspaceNavigation.findIndex((item) => item.id === activeTab) + 1;
  const contentHeadingId =
    activeTab === "home"
      ? "homepage-hero-title"
      : activeTab === "work"
        ? "case-study-index-title"
        : `workspace-${activeTab}-title`;
  return (
    <>
      <a
        href="#page-content"
        className="bg-foreground text-background focus-visible:outline-focus fixed top-3 left-3 z-50 -translate-y-20 rounded-md px-4 py-3 font-sans text-sm font-semibold transition-transform focus:translate-y-0 focus-visible:outline-3 focus-visible:outline-offset-3 motion-reduce:transition-none"
      >
        {shellContent.skipLink}
      </a>

      <div className="portfolio-canvas bg-canvas text-foreground min-h-dvh">
        <PortfolioHeader
          activePage={activeTab}
          currentLocale={currentLocale}
          localeMessages={localeMessages}
          navigationItems={workspaceNavigation}
          navigationLabel={shellContent.workspaceNavigation}
          paletteMessages={paletteMessages}
        />

        <main
          id="page-content"
          tabIndex={-1}
          className="max-w-shell px-page-gutter relative isolate mx-auto w-full pb-10 sm:pb-14"
        >
          <div aria-hidden="true" className="brand-watermark pointer-events-none absolute -z-10">
            <span className="brand-watermark-image block size-full" />
          </div>

          <header
            data-page-masthead
            className="border-line grid gap-7 border-x border-b px-5 py-10 sm:px-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.55fr)] lg:items-end lg:gap-14 lg:px-10 lg:py-16"
          >
            <div>
              <p className="text-accent font-mono text-[0.6875rem] font-medium tracking-[0.12em] uppercase">
                {String(currentPageNumber).padStart(2, "0")} /{" "}
                {String(workspaceNavigation.length).padStart(2, "0")} · {pageContent.kicker}
              </p>
              <h1 className="font-display mt-3 max-w-[18ch] text-[clamp(2.75rem,7vw,5.75rem)] leading-[0.88] font-medium tracking-[-0.05em] text-balance">
                {pageContent.title}
              </h1>
            </div>
            <p className="text-muted max-w-[38rem] text-sm leading-6 lg:justify-self-end lg:text-base lg:leading-7">
              {pageContent.description}
            </p>
          </header>

          <section id="workspace-section" tabIndex={-1} aria-labelledby={contentHeadingId}>
            <div
              data-portfolio-content
              className="border-line bg-background shadow-shell overflow-hidden border-x border-b"
            >
              {children ?? (
                <div className="flex min-h-[24rem] items-center px-5 py-14 sm:px-10">
                  <h2 id={`workspace-${activeTab}-title`} className="font-display text-4xl">
                    {pageContent.title}
                  </h2>
                </div>
              )}
            </div>
          </section>

          <footer className="border-line text-quiet flex flex-wrap items-center justify-between gap-3 border-x border-b px-5 py-4 font-mono text-[0.625rem] tracking-[0.1em] uppercase sm:px-8">
            <span translate="no">{siteConfig.brandName}</span>
            <span>{currentNavigationLabel}</span>
          </footer>
        </main>
      </div>
    </>
  );
}

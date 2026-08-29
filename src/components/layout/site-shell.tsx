import type { ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { WorkspaceTabs } from "@/components/layout/workspace-tabs";
import { WorkspaceIntro } from "@/components/sections/workspace-intro";
import type { LocaleSwitcherMessages } from "@/components/ui/locale-switcher";
import type { PaletteSwitcherMessages } from "@/components/ui/palette-switcher";
import { getWorkspacePage, siteConfig, type WorkspacePageId } from "@/content/site";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { palettes } from "@/lib/palettes";

type SiteShellProps = {
  activeTab: WorkspacePageId;
  children?: ReactNode;
};

export async function SiteShell({ activeTab, children }: SiteShellProps) {
  const [t, currentLocale] = await Promise.all([getTranslations(), getLocale()]);
  const currentPage = getWorkspacePage(activeTab);
  const localeMessages = {
    label: t("LocaleSwitcher.label"),
    switchLabels: Object.fromEntries(
      routing.locales.map((locale) => {
        const language = t(`LocaleSwitcher.languages.${locale}`);

        return [locale, t("LocaleSwitcher.switchTo", { language })];
      }),
    ),
  } as LocaleSwitcherMessages;
  const paletteMessages = {
    legend: t("PaletteSwitcher.legend"),
    palettes: Object.fromEntries(
      palettes.map((palette) => {
        const label = t(`PaletteSwitcher.palettes.${palette.id}`);

        return [
          palette.id,
          {
            label,
            useLabel: t("PaletteSwitcher.usePalette", { palette: label }),
            activeLabel: t("PaletteSwitcher.activePalette", { palette: label }),
          },
        ];
      }),
    ),
  } as PaletteSwitcherMessages;

  return (
    <>
      <a
        href="#page-content"
        className="bg-foreground text-background focus-visible:outline-focus fixed top-3 left-3 z-50 -translate-y-20 rounded-md px-4 py-3 font-sans text-sm font-semibold transition-transform focus:translate-y-0 focus-visible:outline-3 focus-visible:outline-offset-3 motion-reduce:transition-none"
      >
        {t("SiteShell.skipLink")}
      </a>

      <div className="page-shell bg-canvas px-page-gutter text-foreground min-h-dvh py-5 transition-colors duration-150 motion-reduce:transition-none sm:py-8">
        <WorkspaceIntro
          kicker={t(`WorkspacePages.${activeTab}.kicker`)}
          title={t(`WorkspacePages.${activeTab}.title`)}
          description={t(`WorkspacePages.${activeTab}.description`)}
          currentLocale={currentLocale}
          currentHref={currentPage.href}
          localeMessages={localeMessages}
          paletteMessages={paletteMessages}
        />
        <main id="page-content" tabIndex={-1}>
          <section className="workspace-shell max-w-shell rounded-shell border-line bg-background shadow-shell mx-auto flex min-h-[calc(100dvh-2.5rem)] w-full flex-col overflow-hidden border transition-colors duration-150 motion-reduce:transition-none sm:min-h-[calc(100dvh-4rem)]">
            <header className="workspace-header">
              <div className="border-line bg-background flex min-h-11 items-stretch overflow-hidden border-b transition-colors duration-150 motion-reduce:transition-none">
                <div
                  className="border-line hidden shrink-0 items-center gap-1.5 border-r px-4 md:flex"
                  aria-hidden="true"
                >
                  <span className="bg-line-strong size-1.5 rounded-full" />
                  <span className="bg-line-strong size-1.5 rounded-full" />
                  <span className="bg-line-strong size-1.5 rounded-full" />
                </div>
                <WorkspaceTabs activeTab={activeTab} label={t("SiteShell.workspaceNavigation")} />
              </div>

              <div className="border-line flex items-center border-b px-5 py-4 transition-colors duration-150 motion-reduce:transition-none sm:px-8">
                <Link
                  href="/"
                  translate="no"
                  aria-label={siteConfig.brandName}
                  className="focus-visible:outline-focus inline-flex min-h-11 min-w-0 items-center gap-2.5 rounded-sm focus-visible:outline-3 focus-visible:outline-offset-3"
                >
                  <span aria-hidden="true" className="brand-header-mark shrink-0" />
                  <span className="min-w-0 font-mono text-[0.8125rem] font-semibold tracking-[0.08em] whitespace-nowrap uppercase">
                    PARRDUS<span className="text-accent">-SOLUTIONS</span>
                  </span>
                </Link>
              </div>
            </header>

            <div className="workspace-content bg-background relative isolate flex min-h-[32rem] flex-1 overflow-hidden transition-colors duration-150 motion-reduce:transition-none">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 bg-[image:var(--workspace-background)]"
              />
              <div
                aria-hidden="true"
                className="brand-watermark pointer-events-none absolute -z-10"
              >
                <span className="brand-watermark-image block size-full" />
              </div>
              {children}
            </div>
          </section>
        </main>
      </div>
    </>
  );
}

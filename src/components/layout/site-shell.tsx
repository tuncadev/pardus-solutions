import type { ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { SafariBrowserChrome } from "@/components/layout/safari-browser-chrome";
import { FinderWindow } from "@/components/ui/finder-window";
import type { LocaleSwitcherMessages } from "@/components/ui/locale-switcher";
import type { PaletteSwitcherMessages } from "@/components/ui/palette-switcher";
import type { SystemThemeSwitcherMessages } from "@/components/ui/system-theme-switcher";
import { getWorkspacePage, type WorkspacePageId } from "@/content/site";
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
  const systemThemeMessages = {
    legend: t("SystemThemeSwitcher.legend"),
    activeLabel: t.raw("SystemThemeSwitcher.activeLabel") as string,
    unavailableLabel: t.raw("SystemThemeSwitcher.unavailableLabel") as string,
    systems: {
      apple: t("SystemThemeSwitcher.systems.apple"),
      ubuntu: t("SystemThemeSwitcher.systems.ubuntu"),
      windows: t("SystemThemeSwitcher.systems.windows"),
    },
  } as SystemThemeSwitcherMessages;

  return (
    <>
      <a
        href="#page-content"
        className="bg-foreground text-background focus-visible:outline-focus fixed top-3 left-3 z-50 -translate-y-20 rounded-md px-4 py-3 font-sans text-sm font-semibold transition-transform focus:translate-y-0 focus-visible:outline-3 focus-visible:outline-offset-3 motion-reduce:transition-none"
      >
        {t("SiteShell.skipLink")}
      </a>

      <div className="page-shell bg-canvas px-page-gutter text-foreground min-h-dvh py-3 transition-colors duration-150 motion-reduce:transition-none sm:py-6">
        <main
          id="page-content"
          tabIndex={-1}
          className="workspace-shell max-w-shell rounded-browser shadow-browser mx-auto flex min-h-[calc(100dvh-1.5rem)] w-full flex-col overflow-hidden border border-white/20 bg-[var(--system-chrome)] transition-colors duration-150 motion-reduce:transition-none sm:min-h-[calc(100dvh-3rem)]"
        >
          <h1 className="sr-only">{t(`WorkspacePages.${activeTab}.title`)}</h1>
          <p className="sr-only">{t(`WorkspacePages.${activeTab}.description`)}</p>

          <SafariBrowserChrome
            activeTab={activeTab}
            navigationLabel={t("SiteShell.workspaceNavigation")}
            currentLocale={currentLocale}
            localeMessages={localeMessages}
            paletteMessages={paletteMessages}
            systemThemeMessages={systemThemeMessages}
          />

          <div className="workspace-content bg-background relative isolate flex min-h-[32rem] flex-1 overflow-hidden transition-colors duration-150 motion-reduce:transition-none">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 bg-[image:var(--workspace-background)]"
            />
            <div aria-hidden="true" className="brand-watermark pointer-events-none absolute -z-10">
              <span className="brand-watermark-image block size-full" />
            </div>
            <div className="relative z-10 flex min-w-0 flex-1 flex-col gap-4 p-3 sm:gap-6 sm:p-6 lg:p-8">
              {children ?? (
                <section aria-labelledby={`workspace-${activeTab}-title`}>
                  <FinderWindow
                    title={t(`WorkspacePages.${activeTab}.title`)}
                    footer={
                      <>
                        <span>{t(`WorkspacePages.${activeTab}.kicker`)}</span>
                        <span translate="no">{currentPage.tabLabel}</span>
                      </>
                    }
                  >
                    <div className="flex min-h-[24rem] items-center px-6 py-14 sm:px-12">
                      <div className="max-w-2xl">
                        <p className="text-accent font-mono text-xs font-medium tracking-[0.1em] uppercase">
                          {t(`WorkspacePages.${activeTab}.kicker`)}
                        </p>
                        <h2
                          id={`workspace-${activeTab}-title`}
                          className="font-display mt-3 text-[clamp(2.5rem,7vw,5rem)] leading-none font-semibold tracking-[-0.04em]"
                        >
                          {t(`WorkspacePages.${activeTab}.title`)}
                        </h2>
                        <p className="text-muted mt-5 max-w-xl text-base leading-7">
                          {t(`WorkspacePages.${activeTab}.description`)}
                        </p>
                      </div>
                    </div>
                  </FinderWindow>
                </section>
              )}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}

import { LocaleSwitcher, type LocaleSwitcherMessages } from "@/components/ui/locale-switcher";
import { PaletteSwitcher, type PaletteSwitcherMessages } from "@/components/ui/palette-switcher";
import { siteConfig } from "@/content/site";
import type { AppPathname } from "@/i18n/metadata";
import type { AppLocale } from "@/i18n/routing";

type WorkspaceIntroProps = {
  kicker: string;
  title: string;
  description: string;
  currentLocale: AppLocale;
  currentHref: AppPathname;
  localeMessages: LocaleSwitcherMessages;
  paletteMessages: PaletteSwitcherMessages;
};

export function WorkspaceIntro({
  kicker,
  title,
  description,
  currentLocale,
  currentHref,
  localeMessages,
  paletteMessages,
}: WorkspaceIntroProps) {
  return (
    <header
      aria-labelledby="homepage-intro-title"
      className="page-intro max-w-shell mx-auto mb-5 grid w-full grid-cols-1 items-end gap-5 sm:mb-7 sm:gap-7 md:grid-cols-[minmax(0,1fr)_auto]"
    >
      <div className="min-w-0">
        <p className="text-accent-secondary mb-2 font-mono text-xs leading-5 font-medium tracking-[0.09em] uppercase">
          <span translate="no">{siteConfig.brandName}</span> · {kicker}
        </p>
        <h1
          id="homepage-intro-title"
          className="font-display text-[clamp(1.875rem,3vw,2.625rem)] leading-none font-semibold tracking-[-0.02em]"
        >
          {title}
        </h1>
        <p className="text-muted mt-3 max-w-[45rem] text-sm leading-[1.6]">{description}</p>
      </div>
      <div className="flex flex-col items-end gap-2.5 justify-self-end">
        <LocaleSwitcher
          currentLocale={currentLocale}
          href={currentHref}
          messages={localeMessages}
        />
        <PaletteSwitcher messages={paletteMessages} />
      </div>
    </header>
  );
}

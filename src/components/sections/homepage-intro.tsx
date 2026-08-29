import { PaletteSwitcher } from "@/components/ui/palette-switcher";
import { siteConfig } from "@/content/site";

export function HomepageIntro() {
  const { kicker, title, description } = siteConfig.homepageIntro;

  return (
    <section
      aria-labelledby="homepage-intro-title"
      className="max-w-shell mx-auto mb-5 grid w-full grid-cols-1 items-end gap-5 sm:mb-7 sm:gap-7 md:grid-cols-[minmax(0,1fr)_auto]"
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
      <PaletteSwitcher />
    </section>
  );
}

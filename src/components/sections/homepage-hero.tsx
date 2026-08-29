import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

const proofFields = ["inventory", "domains", "verifiedRole", "coreStack"] as const;

export async function HomepageHero() {
  const t = await getTranslations("HomepageHero");

  return (
    <section
      aria-labelledby="homepage-hero-title"
      className="border-line grid w-full grid-cols-1 content-center gap-12 border-b px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)] lg:gap-16 lg:px-12 lg:py-20 xl:gap-20 xl:px-14"
    >
      <div className="min-w-0">
        <p className="text-accent mb-3 font-mono text-xs leading-5 font-medium tracking-[0.1em] uppercase">
          {t("eyebrow")}
        </p>
        <h2
          id="homepage-hero-title"
          className="max-w-[12ch] font-sans text-[clamp(3rem,7vw,5.25rem)] leading-[0.94] font-semibold tracking-[-0.055em] text-balance"
        >
          <span className="block">{t("titleLead")}</span>
          <span className="text-accent block">{t("titleAccent")}</span>
        </h2>
        <p className="text-muted mt-7 max-w-[39rem] text-base leading-[1.7] sm:text-[1.0625rem]">
          {t("description")}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/work"
            className="bg-foreground text-background hover:bg-accent focus-visible:outline-focus active:bg-accent inline-flex min-h-11 items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-3 motion-reduce:transition-none"
          >
            {t("primaryAction")}
          </Link>
          <Link
            href="/notes"
            className="border-line-strong bg-background text-foreground hover:bg-surface focus-visible:outline-focus active:bg-surface-raised inline-flex min-h-11 items-center justify-center rounded-full border px-5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-3 motion-reduce:transition-none"
          >
            {t("secondaryAction")}
          </Link>
        </div>
      </div>

      <dl className="border-foreground self-center border-t-2">
        {proofFields.map((field) => (
          <div
            key={field}
            className="border-line grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 border-b py-4 sm:grid-cols-[7.25rem_minmax(0,1fr)] sm:py-[1.125rem]"
          >
            <dt className="text-quiet pt-0.5 font-mono text-[0.6875rem] leading-4 font-medium tracking-[0.09em] uppercase">
              {t(`facts.${field}.label`)}
            </dt>
            <dd
              translate={field === "verifiedRole" || field === "coreStack" ? "no" : undefined}
              className="min-w-0 text-sm leading-6 font-semibold break-words"
            >
              {t(`facts.${field}.value`)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

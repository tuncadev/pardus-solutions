import { getTranslations } from "next-intl/server";
import { FinderWindow } from "@/components/ui/finder-window";
import { Link } from "@/i18n/navigation";

const proofFields = ["inventory", "domains", "verifiedRole", "coreStack"] as const;

export async function HomepageHero() {
  const t = await getTranslations("HomepageHero");

  return (
    <section aria-labelledby="homepage-hero-title">
      <FinderWindow
        title={t("windowTitle")}
        sidebar={
          <nav aria-label={t("windowTitle")} className="p-3 font-sans text-xs">
            <div className="grid gap-1">
              <Link
                href="/"
                aria-current="page"
                className="bg-surface-raised text-foreground flex min-h-9 items-center gap-2 rounded-lg px-3"
              >
                <span className="text-[#6da9d0]" aria-hidden="true">
                  ⌂
                </span>
                <span translate="no">home.tsx</span>
              </Link>
              <Link
                href="/work"
                className="text-muted hover:bg-surface-raised focus-visible:outline-focus flex min-h-9 items-center gap-2 rounded-lg px-3 focus-visible:outline-3 focus-visible:outline-offset-1"
              >
                <span className="text-[#6da9d0]" aria-hidden="true">
                  ▣
                </span>
                <span translate="no">work.json</span>
              </Link>
              <Link
                href="/notes"
                className="text-muted hover:bg-surface-raised focus-visible:outline-focus flex min-h-9 items-center gap-2 rounded-lg px-3 focus-visible:outline-3 focus-visible:outline-offset-1"
              >
                <span className="text-[#6da9d0]" aria-hidden="true">
                  ✎
                </span>
                <span translate="no">notes.md</span>
              </Link>
            </div>
            <div className="border-line text-quiet mt-5 grid gap-1 border-t pt-4 font-mono text-[0.625rem] tracking-[0.05em] uppercase">
              <span className="px-3">WordPress</span>
              <span className="px-3">Commerce</span>
              <span className="px-3">AI products</span>
            </div>
          </nav>
        }
        footer={
          <>
            <span>{t("facts.domains.label")}</span>
            <span translate="no">home.tsx</span>
          </>
        }
      >
        <div className="border-line text-quiet flex min-h-10 items-center gap-2 border-b px-5 font-mono text-[0.625rem] tracking-[0.04em] sm:px-8">
          <span translate="no">PARRDUS-SOLUTIONS</span>
          <span aria-hidden="true">›</span>
          <span>{t("windowTitle")}</span>
        </div>

        <div className="grid grid-cols-1 content-center gap-10 px-5 py-12 sm:px-8 sm:py-14 lg:grid-cols-[minmax(0,1.25fr)_minmax(16rem,0.75fr)] lg:gap-12 lg:px-10 lg:py-16 xl:px-12">
          <div className="min-w-0">
            <p className="text-accent mb-3 font-mono text-xs leading-5 font-medium tracking-[0.1em] uppercase">
              {t("eyebrow")}
            </p>
            <h2
              id="homepage-hero-title"
              className="max-w-[13ch] font-sans text-[clamp(2.75rem,6vw,4.75rem)] leading-[0.96] font-semibold tracking-[-0.055em] text-balance"
            >
              <span className="block">{t("titleLead")}</span>
              <span className="text-accent font-display block font-medium italic">
                {t("titleAccent")}
              </span>
            </h2>
            <p className="text-muted mt-6 max-w-[39rem] text-base leading-[1.7]">
              {t("description")}
            </p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <Link
                href="/work"
                className="bg-foreground text-background hover:bg-accent focus-visible:outline-focus active:bg-accent inline-flex min-h-11 items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-3 motion-reduce:transition-none"
              >
                {t("primaryAction")}
              </Link>
              <Link
                href="/notes"
                className="border-line-strong bg-surface text-foreground hover:bg-surface-raised focus-visible:outline-focus active:bg-surface-raised inline-flex min-h-11 items-center justify-center rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-3 motion-reduce:transition-none"
              >
                {t("secondaryAction")}
              </Link>
            </div>
          </div>

          <dl className="border-line self-center overflow-hidden rounded-xl border bg-[color-mix(in_srgb,var(--palette-surface)_35%,transparent)]">
            {proofFields.map((field) => (
              <div
                key={field}
                className="border-line grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 border-b px-4 py-4 last:border-b-0"
              >
                <dt className="text-quiet pt-0.5 font-mono text-[0.625rem] leading-4 font-medium tracking-[0.07em] uppercase">
                  {t(`facts.${field}.label`)}
                </dt>
                <dd
                  translate={field === "verifiedRole" || field === "coreStack" ? "no" : undefined}
                  className="min-w-0 text-xs leading-5 font-semibold break-words"
                >
                  {t(`facts.${field}.value`)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </FinderWindow>
    </section>
  );
}

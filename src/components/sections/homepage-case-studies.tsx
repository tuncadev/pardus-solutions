import { getTranslations } from "next-intl/server";
import { CaseStudySlider, type CaseStudySliderCase } from "@/components/sections/case-study-slider";
import {
  homepageCaseStudyCategories,
  homepageCaseStudyDefinitions,
} from "@/content/homepage-case-studies";

export async function HomepageCaseStudies() {
  const t = await getTranslations("HomepageCaseStudies");
  const categories = homepageCaseStudyCategories.map((category) => ({
    ...category,
    label: t(`categories.${category.id}`),
  }));
  const cases: CaseStudySliderCase[] = homepageCaseStudyDefinitions.map((caseStudy) => ({
    ...caseStudy,
    tag: t(`cases.${caseStudy.id}.tag`),
    title: t(`cases.${caseStudy.id}.title`),
    summary: t(`cases.${caseStudy.id}.summary`),
    image: {
      ...caseStudy.image,
      alt: t(`cases.${caseStudy.id}.imageAlt`),
    },
    facts: (["primary", "system", "proof"] as const).map((fact) => ({
      label: t(`cases.${caseStudy.id}.facts.${fact}.label`),
      value: t(`cases.${caseStudy.id}.facts.${fact}.value`),
      translate: fact === "system" ? ("no" as const) : undefined,
    })),
  }));

  return (
    <section
      id="case-studies"
      aria-labelledby="case-study-index-title"
      className="border-line w-full border-b px-5 py-12 sm:px-8 sm:py-14 lg:px-12 lg:py-16 xl:px-14"
    >
      <header className="mb-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.72fr)] lg:items-end lg:gap-12">
        <div>
          <p className="text-accent font-mono text-xs leading-5 font-medium tracking-[0.1em] uppercase">
            {t("eyebrow")}
          </p>
          <h2
            id="case-study-index-title"
            className="mt-2 max-w-[24ch] font-sans text-[clamp(2rem,4.5vw,3rem)] leading-[1.02] font-semibold tracking-[-0.045em] text-balance"
          >
            {t("title")}
          </h2>
        </div>
        <p className="text-muted max-w-[38rem] text-sm leading-6 lg:justify-self-end">
          {t("description")}
        </p>
      </header>

      <CaseStudySlider
        categories={categories}
        cases={cases}
        messages={{
          tabsLabel: t("tabsLabel"),
          previous: t("previous"),
          next: t("next"),
          carouselLabel: t("carouselLabel"),
          slideStatusPattern: t.raw("slideStatus") as string,
          slideLabelPattern: t.raw("slideLabel") as string,
        }}
      />
    </section>
  );
}

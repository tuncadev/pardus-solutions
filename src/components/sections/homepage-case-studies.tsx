import { CaseStudySlider, type CaseStudySliderCase } from "@/components/sections/case-study-slider";
import { FinderWindow } from "@/components/ui/finder-window";
import { getHomepageCaseStudiesContent } from "@/content/components";
import type { AppLocale } from "@/i18n/routing";

export function HomepageCaseStudies({ locale }: { locale: AppLocale }) {
  const { content, data } = getHomepageCaseStudiesContent(locale);
  const categories = data.categories.map((category) => ({
    ...category,
    label: content.categories[category.id],
  }));
  const cases: CaseStudySliderCase[] = data.cases.map((caseStudy) => ({
    ...caseStudy,
    tag: content.cases[caseStudy.id].tag,
    title: content.cases[caseStudy.id].title,
    summary: content.cases[caseStudy.id].summary,
    image: {
      ...caseStudy.image,
      alt: content.cases[caseStudy.id].imageAlt,
    },
    facts: data.factOrder.map((fact) => ({
      label: content.cases[caseStudy.id].facts[fact].label,
      value: content.cases[caseStudy.id].facts[fact].value,
      translate: data.nonTranslatableFacts.includes(fact) ? ("no" as const) : undefined,
    })),
  }));

  return (
    <section id="case-studies" aria-labelledby="case-study-index-title">
      <FinderWindow
        windowId="homepage-case-studies"
        title={content.windowTitle}
        footer={
          <>
            <span>{content.carouselLabel}</span>
            <span>{content.tabsLabel}</span>
          </>
        }
      >
        <div className="border-line text-quiet flex min-h-10 items-center gap-2 border-b px-5 font-mono text-[0.625rem] tracking-[0.04em] sm:px-8">
          <span translate="no">PARRDUS-SOLUTIONS</span>
          <span aria-hidden="true">›</span>
          <span>{content.windowTitle}</span>
        </div>

        <header className="border-line grid gap-4 border-b px-5 py-7 sm:px-8 sm:py-8 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.72fr)] lg:items-end lg:gap-10">
          <div>
            <p className="text-accent font-mono text-xs leading-5 font-medium tracking-[0.1em] uppercase">
              {content.eyebrow}
            </p>
            <h2
              id="case-study-index-title"
              className="mt-2 max-w-[24ch] font-sans text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.02] font-semibold tracking-[-0.045em] text-balance"
            >
              {content.title}
            </h2>
          </div>
          <p className="text-muted max-w-[38rem] text-sm leading-6 lg:justify-self-end">
            {content.description}
          </p>
        </header>

        <CaseStudySlider
          categories={categories}
          cases={cases}
          messages={{
            tabsLabel: content.tabsLabel,
            previous: content.previous,
            next: content.next,
            carouselLabel: content.carouselLabel,
            slideStatusPattern: content.slideStatus,
            slideLabelPattern: content.slideLabel,
          }}
        />
      </FinderWindow>
    </section>
  );
}

"use client";

import Image from "next/image";
import { useMemo, useState, type KeyboardEvent } from "react";
import type {
  HomepageCaseStudyCategoryId,
  HomepageCaseStudyId,
} from "@/content/homepage-case-studies";
import { cn } from "@/lib/cn";

export type CaseStudySliderCase = {
  id: HomepageCaseStudyId;
  tag: string;
  title: string;
  summary: string;
  image: {
    src: string;
    width: number;
    height: number;
    alt: string;
  };
  facts: Array<{
    label: string;
    value: string;
    translate: "no" | undefined;
  }>;
};

type CaseStudySliderCategory = {
  id: HomepageCaseStudyCategoryId;
  label: string;
  caseIds: readonly HomepageCaseStudyId[];
};

type CaseStudySliderProps = {
  categories: readonly CaseStudySliderCategory[];
  cases: readonly CaseStudySliderCase[];
  messages: {
    tabsLabel: string;
    previous: string;
    next: string;
    carouselLabel: string;
    slideStatusPattern: string;
    slideLabelPattern: string;
  };
};

const initialSlideIndexes: Record<HomepageCaseStudyCategoryId, number> = {
  all: 0,
  web: 0,
  commerce: 0,
  ai: 0,
};

function formatPosition(pattern: string, current: number, total: number) {
  return pattern.replace("{current}", String(current)).replace("{total}", String(total));
}

export function CaseStudySlider({ categories, cases, messages }: CaseStudySliderProps) {
  const [activeCategory, setActiveCategory] = useState<HomepageCaseStudyCategoryId>("all");
  const [slideIndexes, setSlideIndexes] = useState(initialSlideIndexes);
  const caseById = useMemo(
    () => new Map(cases.map((caseStudy) => [caseStudy.id, caseStudy])),
    [cases],
  );

  const selectCategory = (categoryId: HomepageCaseStudyCategoryId) => {
    setActiveCategory(categoryId);
  };

  const moveSlide = (
    categoryId: HomepageCaseStudyCategoryId,
    slideCount: number,
    direction: -1 | 1,
  ) => {
    if (slideCount < 2) return;

    setSlideIndexes((current) => ({
      ...current,
      [categoryId]: (current[categoryId] + direction + slideCount) % slideCount,
    }));
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, categoryIndex: number) => {
    let nextIndex = categoryIndex;

    if (event.key === "ArrowRight") nextIndex = (categoryIndex + 1) % categories.length;
    else if (event.key === "ArrowLeft")
      nextIndex = (categoryIndex - 1 + categories.length) % categories.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = categories.length - 1;
    else return;

    event.preventDefault();
    const nextCategory = categories[nextIndex];

    if (!nextCategory) return;

    selectCategory(nextCategory.id);
    document.getElementById(`case-category-${nextCategory.id}`)?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label={messages.tabsLabel} className="mb-6 flex flex-wrap gap-2">
        {categories.map((category, categoryIndex) => {
          const isActive = category.id === activeCategory;

          return (
            <button
              key={category.id}
              id={`case-category-${category.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`case-panel-${category.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => selectCategory(category.id)}
              onKeyDown={(event) => handleTabKeyDown(event, categoryIndex)}
              className={cn(
                "border-line-strong text-muted hover:border-accent hover:text-foreground focus-visible:outline-focus inline-flex min-h-11 items-center rounded-sm border px-4 font-sans text-xs font-medium transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-3 motion-reduce:transition-none",
                isActive && "border-accent bg-accent text-background hover:text-background",
              )}
            >
              {category.label}
            </button>
          );
        })}
      </div>

      {categories.map((category) => {
        const categoryCases = category.caseIds.flatMap((caseId) => {
          const caseStudy = caseById.get(caseId);
          return caseStudy ? [caseStudy] : [];
        });
        const activeSlide = slideIndexes[category.id] % categoryCases.length;
        const hasMultipleSlides = categoryCases.length > 1;

        return (
          <div
            key={category.id}
            id={`case-panel-${category.id}`}
            role="tabpanel"
            aria-labelledby={`case-category-${category.id}`}
            hidden={category.id !== activeCategory}
          >
            <div
              role="region"
              aria-roledescription="carousel"
              aria-label={messages.carouselLabel}
              className="border-line overflow-hidden border-y"
            >
              <div
                data-case-study-track
                className="flex transition-transform duration-300 ease-out motion-reduce:transition-none"
                style={{ transform: `translateX(-${activeSlide * 100}%)` }}
              >
                {categoryCases.map((caseStudy, slideIndex) => (
                  <div
                    key={caseStudy.id}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={formatPosition(
                      messages.slideLabelPattern,
                      slideIndex + 1,
                      categoryCases.length,
                    )}
                    aria-hidden={slideIndex !== activeSlide}
                    className="w-full shrink-0"
                  >
                    <article className="grid grid-cols-1 lg:grid-cols-[minmax(20rem,0.95fr)_minmax(0,1.05fr)]">
                      <div className="bg-surface relative min-h-64 overflow-hidden sm:min-h-80 lg:min-h-[23rem]">
                        <Image
                          src={caseStudy.image.src}
                          alt={caseStudy.image.alt}
                          fill
                          sizes="(min-width: 1024px) 43vw, 100vw"
                          className="object-cover object-top"
                        />
                      </div>

                      <div className="border-line flex min-w-0 flex-col justify-center border-t px-5 py-8 sm:px-8 sm:py-10 lg:border-t-0 lg:border-l lg:px-10">
                        <p className="text-accent font-mono text-[0.6875rem] leading-4 font-medium tracking-[0.1em] uppercase">
                          {caseStudy.tag}
                        </p>
                        <h3 className="mt-2 font-sans text-[clamp(1.75rem,3.5vw,2.5rem)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance">
                          {caseStudy.title}
                        </h3>
                        <p className="text-muted mt-4 max-w-[42rem] text-sm leading-6 sm:text-[0.9375rem] sm:leading-7">
                          {caseStudy.summary}
                        </p>

                        <dl className="border-line mt-6 grid grid-cols-1 border-t sm:grid-cols-3">
                          {caseStudy.facts.map((fact) => (
                            <div key={fact.label} className="min-w-0 pt-4 sm:pr-4">
                              <dt className="text-quiet font-mono text-[0.625rem] leading-4 font-medium tracking-[0.09em] uppercase">
                                {fact.label}
                              </dt>
                              <dd
                                translate={fact.translate}
                                className="mt-1.5 text-xs leading-5 font-semibold break-words"
                              >
                                {fact.value}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-line flex min-h-14 items-center justify-between gap-4 border-b">
              <p
                aria-live="polite"
                aria-atomic="true"
                className="text-quiet font-mono text-[0.6875rem] tracking-[0.1em] uppercase"
              >
                {formatPosition(messages.slideStatusPattern, activeSlide + 1, categoryCases.length)}
              </p>
              <div className="flex self-stretch">
                <button
                  type="button"
                  disabled={!hasMultipleSlides}
                  aria-label={messages.previous}
                  onClick={() => moveSlide(category.id, categoryCases.length, -1)}
                  className="border-line text-foreground hover:bg-surface focus-visible:outline-focus disabled:text-quiet inline-flex min-w-14 items-center justify-center border-l text-lg transition-colors duration-150 focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-offset-[-3px] disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none"
                >
                  <span aria-hidden="true">←</span>
                </button>
                <button
                  type="button"
                  disabled={!hasMultipleSlides}
                  aria-label={messages.next}
                  onClick={() => moveSlide(category.id, categoryCases.length, 1)}
                  className="border-line text-foreground hover:bg-surface focus-visible:outline-focus disabled:text-quiet inline-flex min-w-14 items-center justify-center border-l text-lg transition-colors duration-150 focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-offset-[-3px] disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none"
                >
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

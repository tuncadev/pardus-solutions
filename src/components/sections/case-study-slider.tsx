"use client";

import Image from "next/image";
import { useMemo, useState, useSyncExternalStore, type KeyboardEvent } from "react";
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

const desktopCardsQuery = "(min-width: 1024px)";
const initialSlideIndexes: Record<HomepageCaseStudyCategoryId, number> = {
  all: 0,
  web: 0,
  commerce: 0,
  ai: 0,
};

function subscribeToVisibleCards(onStoreChange: () => void) {
  const query = window.matchMedia(desktopCardsQuery);
  query.addEventListener("change", onStoreChange);

  return () => query.removeEventListener("change", onStoreChange);
}

function getVisibleCardsSnapshot() {
  return window.matchMedia(desktopCardsQuery).matches ? 2 : 1;
}

function getVisibleCardsServerSnapshot() {
  return 1;
}

function formatPosition(pattern: string, current: number | string, total: number) {
  return pattern.replace("{current}", String(current)).replace("{total}", String(total));
}

export function CaseStudySlider({ categories, cases, messages }: CaseStudySliderProps) {
  const [activeCategory, setActiveCategory] = useState<HomepageCaseStudyCategoryId>("all");
  const [slideIndexes, setSlideIndexes] = useState(initialSlideIndexes);
  const visibleCards = useSyncExternalStore(
    subscribeToVisibleCards,
    getVisibleCardsSnapshot,
    getVisibleCardsServerSnapshot,
  );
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
    const maximumStart = Math.max(0, slideCount - Math.min(visibleCards, slideCount));
    if (maximumStart === 0) return;

    setSlideIndexes((current) => {
      const currentStart = Math.min(current[categoryId], maximumStart);
      const nextStart =
        direction === 1
          ? currentStart >= maximumStart
            ? 0
            : currentStart + 1
          : currentStart <= 0
            ? maximumStart
            : currentStart - 1;

      return { ...current, [categoryId]: nextStart };
    });
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, categoryIndex: number) => {
    let nextIndex = categoryIndex;

    if (event.key === "ArrowDown" || event.key === "ArrowRight")
      nextIndex = (categoryIndex + 1) % categories.length;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft")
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
    <div className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)]">
      <div
        role="tablist"
        aria-label={messages.tabsLabel}
        aria-orientation="vertical"
        className="border-line bg-surface flex gap-1 overflow-x-auto border-b p-3 lg:block lg:min-h-full lg:overflow-visible lg:border-r lg:border-b-0"
      >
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
                "text-muted hover:bg-surface-raised hover:text-foreground focus-visible:outline-focus relative flex min-h-11 min-w-max items-center gap-2 rounded-lg px-3 text-left font-sans text-xs font-medium transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-1 motion-reduce:transition-none lg:mb-1 lg:w-full lg:min-w-0",
                isActive && "bg-surface-raised text-foreground",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 rounded-full bg-[#6da9d0]",
                  isActive && "ring-2 ring-[#6da9d0]/20",
                )}
              />
              <span className="min-w-0 truncate">{category.label}</span>
              <span className="text-quiet ml-auto font-mono text-[0.625rem]">
                {category.caseIds.length}
              </span>
            </button>
          );
        })}
      </div>

      <div className="min-w-0">
        {categories.map((category) => {
          const categoryCases = category.caseIds.flatMap((caseId) => {
            const caseStudy = caseById.get(caseId);
            return caseStudy ? [caseStudy] : [];
          });
          const cardsInView = Math.min(visibleCards, categoryCases.length);
          const maximumStart = Math.max(0, categoryCases.length - cardsInView);
          const activeStart = Math.min(slideIndexes[category.id], maximumStart);
          const visibleEnd = Math.min(activeStart + cardsInView, categoryCases.length);
          const visibleRange =
            visibleEnd > activeStart + 1 ? `${activeStart + 1}–${visibleEnd}` : activeStart + 1;
          const canNavigate = maximumStart > 0;

          return (
            <div
              key={category.id}
              id={`case-panel-${category.id}`}
              role="tabpanel"
              aria-labelledby={`case-category-${category.id}`}
              hidden={category.id !== activeCategory}
            >
              <div className="border-line flex min-h-11 items-center justify-between gap-3 border-b pl-4 sm:pl-5">
                <p
                  aria-live="polite"
                  aria-atomic="true"
                  className="text-quiet truncate font-mono text-[0.625rem] tracking-[0.08em] uppercase"
                >
                  {formatPosition(messages.slideStatusPattern, visibleRange, categoryCases.length)}
                </p>
                <div className="flex self-stretch">
                  <button
                    type="button"
                    disabled={!canNavigate}
                    aria-label={messages.previous}
                    onClick={() => moveSlide(category.id, categoryCases.length, -1)}
                    className="border-line text-foreground hover:bg-surface focus-visible:outline-focus disabled:text-quiet inline-flex min-w-11 items-center justify-center border-l text-lg transition-colors duration-150 focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-offset-[-3px] disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none"
                  >
                    <span aria-hidden="true">‹</span>
                  </button>
                  <button
                    type="button"
                    disabled={!canNavigate}
                    aria-label={messages.next}
                    onClick={() => moveSlide(category.id, categoryCases.length, 1)}
                    className="border-line text-foreground hover:bg-surface focus-visible:outline-focus disabled:text-quiet inline-flex min-w-11 items-center justify-center border-l text-lg transition-colors duration-150 focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-offset-[-3px] disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none"
                  >
                    <span aria-hidden="true">›</span>
                  </button>
                </div>
              </div>

              <div
                role="region"
                aria-roledescription="carousel"
                aria-label={messages.carouselLabel}
                className="overflow-hidden p-4 sm:p-5"
                data-visible-case-count={cardsInView}
              >
                <div
                  data-case-study-track
                  className="-mx-2 flex transition-transform duration-300 ease-out motion-reduce:transition-none"
                  style={{ transform: `translateX(-${activeStart * (100 / cardsInView)}%)` }}
                >
                  {categoryCases.map((caseStudy, slideIndex) => {
                    const isVisible =
                      slideIndex >= activeStart && slideIndex < activeStart + cardsInView;

                    return (
                      <div
                        key={caseStudy.id}
                        role="group"
                        aria-roledescription="slide"
                        aria-label={formatPosition(
                          messages.slideLabelPattern,
                          slideIndex + 1,
                          categoryCases.length,
                        )}
                        aria-hidden={!isVisible}
                        data-case-study-card={caseStudy.id}
                        className="w-full shrink-0 px-2 lg:w-1/2"
                      >
                        <article className="border-line bg-surface flex h-full min-w-0 flex-col overflow-hidden rounded-xl border shadow-[0_0.625rem_1.5rem_rgb(0_0_0/18%)]">
                          <div className="bg-surface-raised border-line relative aspect-[1.55] overflow-hidden border-b">
                            <Image
                              src={caseStudy.image.src}
                              alt={caseStudy.image.alt}
                              fill
                              sizes="(min-width: 1024px) 34vw, 100vw"
                              className="object-cover object-top"
                            />
                          </div>

                          <div className="flex flex-1 flex-col p-5 sm:p-6">
                            <p className="text-accent font-mono text-[0.6875rem] leading-4 font-medium tracking-[0.1em] uppercase">
                              {caseStudy.tag}
                            </p>
                            <h3 className="mt-2 font-sans text-[clamp(1.5rem,2.8vw,2rem)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance">
                              {caseStudy.title}
                            </h3>
                            <p className="text-muted mt-3 text-sm leading-6">{caseStudy.summary}</p>

                            <dl className="border-line mt-5 grid grid-cols-1 border-t sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                              {caseStudy.facts.map((fact) => (
                                <div
                                  key={fact.label}
                                  className="min-w-0 pt-4 sm:pr-3 lg:pr-0 xl:pr-3"
                                >
                                  <dt className="text-quiet font-mono text-[0.625rem] leading-4 font-medium tracking-[0.07em] uppercase">
                                    {fact.label}
                                  </dt>
                                  <dd
                                    translate={fact.translate}
                                    className="mt-1 text-xs leading-5 font-semibold break-words"
                                  >
                                    {fact.value}
                                  </dd>
                                </div>
                              ))}
                            </dl>
                          </div>
                        </article>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

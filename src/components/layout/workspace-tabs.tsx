"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { getWorkspacePage, siteConfig, type WorkspacePageId } from "@/content/site";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

const initialDelayMs = 1_200;
const tabHoldMs = 65;
const restMs = 8_000;

type WorkspaceTabsProps = {
  activeTab: WorkspacePageId;
  label: string;
};

export function WorkspaceTabs({ activeTab, label }: WorkspaceTabsProps) {
  const [attentionTab, setAttentionTab] = useState<WorkspacePageId | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [desktopTabsEnabled, setDesktopTabsEnabled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const activePage = getWorkspacePage(activeTab);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktopQuery = window.matchMedia("(min-width: 768px)");
    const updateMediaState = () => {
      setReducedMotion(motionQuery.matches);
      setDesktopTabsEnabled(desktopQuery.matches);
    };

    updateMediaState();
    motionQuery.addEventListener("change", updateMediaState);
    desktopQuery.addEventListener("change", updateMediaState);

    return () => {
      motionQuery.removeEventListener("change", updateMediaState);
      desktopQuery.removeEventListener("change", updateMediaState);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion || !desktopTabsEnabled) return;

    let step = 0;
    let timer = window.setTimeout(advanceSweep, initialDelayMs);

    function advanceSweep() {
      const nextTab = siteConfig.workspacePages[step];

      if (nextTab) {
        setAttentionTab(nextTab.id);
        step += 1;
        timer = window.setTimeout(advanceSweep, tabHoldMs);
        return;
      }

      setAttentionTab(null);
      step = 0;
      timer = window.setTimeout(advanceSweep, restMs);
    }

    return () => window.clearTimeout(timer);
  }, [desktopTabsEnabled, reducedMotion]);

  const visibleAttentionTab = reducedMotion || !desktopTabsEnabled ? null : attentionTab;

  const handleMobileMenuKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Escape") return;

    event.preventDefault();
    setMobileMenuOpen(false);
    mobileMenuButtonRef.current?.focus();
  };

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="flex min-h-11 md:hidden">
        <button
          ref={mobileMenuButtonRef}
          type="button"
          data-mobile-workspace-trigger
          aria-label={label}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-workspace-navigation"
          onClick={() => setMobileMenuOpen((isOpen) => !isOpen)}
          className="text-foreground hover:bg-surface active:bg-surface-raised focus-visible:outline-focus flex min-h-11 w-full touch-manipulation items-center gap-3 px-4 text-left transition-colors duration-150 focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-offset-[-3px] motion-reduce:transition-none"
        >
          <span
            aria-hidden="true"
            data-mobile-menu-icon
            className="relative block h-4 w-5 shrink-0"
          >
            <span
              className={cn(
                "bg-foreground absolute top-0 left-0 h-px w-5 transition-transform duration-150 motion-reduce:transition-none",
                mobileMenuOpen && "translate-y-[0.4375rem] rotate-45",
              )}
            />
            <span
              className={cn(
                "bg-foreground absolute top-[0.4375rem] left-0 h-px w-5 transition-opacity duration-150 motion-reduce:transition-none",
                mobileMenuOpen && "opacity-0",
              )}
            />
            <span
              className={cn(
                "bg-foreground absolute top-[0.875rem] left-0 h-px w-5 transition-transform duration-150 motion-reduce:transition-none",
                mobileMenuOpen && "-translate-y-[0.4375rem] -rotate-45",
              )}
            />
          </span>
          <span className="font-sans text-xs font-semibold tracking-[0.08em] uppercase">
            {label}
          </span>
          <span className="text-quiet ml-auto font-mono text-[0.6875rem] tracking-[0.08em] uppercase">
            {activePage.tabLabel}
          </span>
        </button>
      </div>

      <nav
        id="mobile-workspace-navigation"
        hidden={!mobileMenuOpen}
        aria-label={label}
        translate="no"
        data-mobile-workspace-menu
        onKeyDown={handleMobileMenuKeyDown}
        className="border-line grid border-t md:hidden"
      >
        {siteConfig.workspacePages.map((tab) => {
          const isActive = tab.id === activeTab;

          return (
            <Link
              key={tab.id}
              href={tab.href}
              data-mobile-workspace-link={tab.id}
              aria-current={isActive ? "page" : undefined}
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "border-line text-menu-item hover:bg-surface active:bg-surface-raised focus-visible:outline-focus relative flex min-h-11 items-center border-t px-5 font-mono text-xs tracking-[0.08em] uppercase transition-colors duration-150 first:border-t-0 focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-offset-[-3px] motion-reduce:transition-none",
                isActive && "bg-surface",
              )}
            >
              {tab.tabLabel}
            </Link>
          );
        })}
      </nav>

      <nav
        className="hidden flex-1 flex-wrap md:flex"
        aria-label={label}
        translate="no"
        data-workspace-navigation="desktop"
        data-attention-motion={reducedMotion || !desktopTabsEnabled ? "disabled" : "enabled"}
      >
        {siteConfig.workspacePages.map((tab) => {
          const isActive = tab.id === activeTab;
          const isAttentionActive = tab.id === visibleAttentionTab;
          const isVisuallyActive = visibleAttentionTab ? isAttentionActive : isActive;

          return (
            <Link
              key={tab.id}
              href={tab.href}
              data-workspace-tab={tab.id}
              data-attention-active={isAttentionActive ? "true" : undefined}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "border-line bg-background text-menu-item focus-visible:outline-focus hover:bg-surface active:bg-surface-raised relative flex min-h-11 shrink-0 items-center border-r px-2 font-mono text-xs tracking-[0.08em] uppercase transition-colors duration-150 focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-offset-[-3px] motion-reduce:transition-none min-[900px]:px-4",
                isVisuallyActive && "bg-surface",
              )}
            >
              {isVisuallyActive ? (
                <span
                  aria-hidden="true"
                  data-workspace-tab-marker
                  className="bg-menu-item pointer-events-none absolute top-0 left-1/2 h-1.5 w-2.5 -translate-x-1/2 [clip-path:polygon(0_0,100%_0,50%_100%)]"
                />
              ) : null}
              {tab.tabLabel}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

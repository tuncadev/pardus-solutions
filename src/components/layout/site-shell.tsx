import Link from "next/link";
import type { ReactNode } from "react";
import { siteConfig } from "@/content/site";

const workspaceTabs = ["home.tsx", "work.json", "notes.md"] as const;

type SiteShellProps = {
  children?: ReactNode;
  intro?: ReactNode;
};

export function SiteShell({ children, intro }: SiteShellProps) {
  return (
    <>
      <a
        href="#page-content"
        className="bg-foreground text-background focus-visible:outline-focus fixed top-3 left-3 z-50 -translate-y-20 rounded-md px-4 py-3 font-sans text-sm font-semibold transition-transform focus:translate-y-0 focus-visible:outline-3 focus-visible:outline-offset-3 motion-reduce:transition-none"
      >
        Skip to content
      </a>

      <div className="bg-canvas px-page-gutter text-foreground min-h-dvh py-5 transition-colors duration-150 motion-reduce:transition-none sm:py-8">
        {intro}
        <div className="max-w-shell rounded-shell border-line bg-background shadow-shell mx-auto flex min-h-[calc(100dvh-2.5rem)] w-full flex-col overflow-hidden border transition-colors duration-150 motion-reduce:transition-none sm:min-h-[calc(100dvh-4rem)]">
          <header>
            <div className="border-line bg-background flex min-h-11 items-stretch overflow-hidden border-b transition-colors duration-150 motion-reduce:transition-none">
              <div
                className="border-line hidden shrink-0 items-center gap-1.5 border-r px-4 min-[375px]:flex"
                aria-hidden="true"
              >
                <span className="bg-line-strong size-1.5 rounded-full" />
                <span className="bg-line-strong size-1.5 rounded-full" />
                <span className="bg-line-strong size-1.5 rounded-full" />
              </div>
              <div className="flex" role="group" aria-label="Workspace files" translate="no">
                {workspaceTabs.map((tab) => (
                  <span
                    key={tab}
                    className="border-line text-quiet first:bg-surface first:text-foreground flex min-h-11 shrink-0 items-center border-r px-2 font-mono text-xs tracking-[0.08em] uppercase min-[375px]:px-4"
                  >
                    {tab}
                  </span>
                ))}
              </div>
            </div>

            <div className="border-line flex items-center border-b px-5 py-4 transition-colors duration-150 motion-reduce:transition-none sm:px-8">
              <Link
                href="/"
                translate="no"
                aria-label={siteConfig.brandName}
                className="focus-visible:outline-focus inline-flex min-h-11 min-w-0 items-center gap-2.5 rounded-sm focus-visible:outline-3 focus-visible:outline-offset-3"
              >
                <span aria-hidden="true" className="brand-header-mark shrink-0" />
                <span className="min-w-0 font-mono text-[0.8125rem] font-semibold tracking-[0.08em] whitespace-nowrap uppercase">
                  PARRDUS<span className="text-accent">-SOLUTIONS</span>
                </span>
              </Link>
            </div>
          </header>

          <main
            id="page-content"
            tabIndex={-1}
            className="bg-background relative isolate flex min-h-[32rem] flex-1 overflow-hidden transition-colors duration-150 motion-reduce:transition-none"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 bg-[image:var(--workspace-background)]"
            />
            <div aria-hidden="true" className="brand-watermark pointer-events-none absolute -z-10">
              <span className="brand-watermark-image block size-full" />
            </div>
            {children}
          </main>
        </div>
      </div>
    </>
  );
}

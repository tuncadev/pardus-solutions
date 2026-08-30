"use client";

import { createContext, type ReactNode, useCallback, useContext, useRef, useState } from "react";
import { FirefoxMark } from "@/components/ui/firefox-mark";
import { UbuntuFolderIcon } from "@/components/ui/ubuntu-folder-icon";
import { cn } from "@/lib/cn";
import { createWindowMinimizeAnimation } from "@/lib/window-minimize-animation";
import { UbuntuTopPanel, type UbuntuTopPanelMessages } from "@/components/ui/ubuntu-top-panel";
import { useSystemTheme } from "@/components/ui/use-system-theme";
import { Link } from "@/i18n/navigation";
import type { AppPathname } from "@/i18n/metadata";

export type AppleDesktopMessages = {
  dockLabel: string;
  ubuntuLauncherLabel: string;
  launcherShortcuts: string;
  safariApp: string;
  firefoxApp: string;
  minimizeSafari: string;
  minimizeFirefox: string;
  restoreSafari: string;
  restoreFirefox: string;
  focusSafari: string;
  focusFirefox: string;
  safariMinimized: string;
  firefoxMinimized: string;
  safariRestored: string;
  firefoxRestored: string;
  minimizeFinder: string;
  restoreFinder: string;
  restoreFiles: string;
  finderMinimized: string;
  filesMinimized: string;
  finderRestored: string;
  filesRestored: string;
  minimizedFinderWindows: string;
  minimizedFilesWindows: string;
};

export type UbuntuLauncherItem = {
  id: string;
  label: string;
  href: AppPathname;
  active: boolean;
};

export type FinderWindowPhase = "open" | "minimizing" | "minimized" | "restoring";

type FinderWindowRecord = {
  windowId: string;
  title: string;
  phase: Exclude<FinderWindowPhase, "open">;
};

type FinderWindowRequest = {
  windowId: string;
  title: string;
  element: HTMLElement;
};

type AppleDesktopContextValue = {
  minimizeSafari: () => void;
  minimizeSafariLabel: string;
  finderWindows: FinderWindowRecord[];
  minimizeFinder: (request: FinderWindowRequest) => void;
  minimizeFinderLabel: string;
};

const AppleDesktopContext = createContext<AppleDesktopContextValue | null>(null);

function useAppleDesktopContext() {
  const context = useContext(AppleDesktopContext);

  if (!context) {
    throw new Error("Apple desktop controls must be used inside AppleDesktop");
  }

  return context;
}

function formatFinderMessage(pattern: string, title: string) {
  return pattern.replace("{title}", title);
}

function afterNextPaint(callback: () => void) {
  requestAnimationFrame(() => requestAnimationFrame(callback));
}

export function useSafariWindow() {
  const context = useAppleDesktopContext();

  return {
    minimize: context.minimizeSafari,
    minimizeLabel: context.minimizeSafariLabel,
  };
}

export function useFinderWindow(windowId: string, title: string) {
  const { finderWindows, minimizeFinder, minimizeFinderLabel } = useAppleDesktopContext();
  const finderWindow = finderWindows.find((item) => item.windowId === windowId);
  const minimize = useCallback(
    (element: HTMLElement) => minimizeFinder({ windowId, title, element }),
    [minimizeFinder, title, windowId],
  );

  return {
    minimize,
    minimizeLabel: formatFinderMessage(minimizeFinderLabel, title),
    phase: finderWindow?.phase ?? "open",
  };
}

function SafariAppIcon() {
  return (
    <span
      aria-hidden="true"
      className="relative grid size-12 place-items-center overflow-hidden rounded-[1.05rem] border border-white/75 bg-[linear-gradient(155deg,#61d7ff_0%,#1597ee_48%,#0875d7_100%)] shadow-[inset_0_1px_1px_rgb(255_255_255/65%),0_5px_12px_rgb(0_69_142/28%)]"
    >
      <svg viewBox="0 0 48 48" className="size-10" aria-hidden="true">
        <circle cx="24" cy="24" r="16.5" fill="none" stroke="white" strokeWidth="1.5" />
        <path d="m27.8 20.2-2.5 5.1-5.1 2.5 2.5-5.1Z" fill="#ff5b55" />
        <path d="m20.2 27.8 2.5-5.1 5.1-2.5-2.5 5.1Z" fill="white" />
        <circle cx="24" cy="24" r="1.5" fill="#174b78" />
        <path
          d="M24 7.5v2.4M24 38.1v2.4M7.5 24h2.4M38.1 24h2.4"
          stroke="white"
          strokeLinecap="round"
          strokeWidth="1.4"
        />
      </svg>
    </span>
  );
}

function FinderFolderIcon() {
  return (
    <span aria-hidden="true" className="relative block h-10 w-12">
      <span className="absolute inset-x-1 top-1.5 h-8 rotate-[-5deg] rounded-[0.55rem] bg-[#8dd4fa]/65 shadow-sm" />
      <svg
        viewBox="0 0 48 40"
        className="absolute inset-0 size-full drop-shadow-[0_5px_7px_rgb(0_70_120/28%)]"
        aria-hidden="true"
      >
        <path
          d="M3.5 9.5A4.5 4.5 0 0 1 8 5h10.2l4 4H40a4.5 4.5 0 0 1 4.5 4.5v18A4.5 4.5 0 0 1 40 36H8a4.5 4.5 0 0 1-4.5-4.5Z"
          fill="#58b9ed"
          stroke="white"
          strokeOpacity="0.72"
        />
        <path d="M4 14h40v17.5A4 4 0 0 1 40 35.5H8a4 4 0 0 1-4-4Z" fill="#76cafa" />
        <path d="M7 17h34" stroke="white" strokeOpacity="0.55" strokeLinecap="round" />
      </svg>
    </span>
  );
}

type AppleDesktopProps = {
  children: ReactNode;
  messages: AppleDesktopMessages;
  ubuntuTopPanelMessages: UbuntuTopPanelMessages;
  ubuntuLauncherItems: UbuntuLauncherItem[];
};

export function AppleDesktop({
  children,
  messages,
  ubuntuTopPanelMessages,
  ubuntuLauncherItems,
}: AppleDesktopProps) {
  const systemTheme = useSystemTheme();
  const isUbuntu = systemTheme === "ubuntu";
  const [isSafariMinimized, setIsSafariMinimized] = useState(false);
  const [finderWindows, setFinderWindows] = useState<FinderWindowRecord[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const stageRef = useRef<HTMLDivElement>(null);
  const safariDockButtonRef = useRef<HTMLButtonElement>(null);
  const safariAnimationRef = useRef<Animation | null>(null);
  const finderAnimationsRef = useRef(new Map<string, Animation>());
  const finderElementsRef = useRef(new Map<string, HTMLElement>());
  const finderDockButtonsRef = useRef(new Map<string, HTMLButtonElement>());

  const focusSafari = useCallback(() => {
    afterNextPaint(() => {
      stageRef.current?.querySelector<HTMLElement>("#page-content")?.focus();
    });
  }, []);

  const watchFinderMinimize = useCallback((windowId: string, animation: Animation) => {
    void animation.finished
      .then(() => {
        if (finderAnimationsRef.current.get(windowId) === animation && animation.playbackRate > 0) {
          setFinderWindows((current) =>
            current.map((item) =>
              item.windowId === windowId ? { ...item, phase: "minimized" } : item,
            ),
          );
        }
      })
      .catch(() => undefined);
  }, []);

  const minimizeFinder = useCallback(
    ({ windowId, title, element }: FinderWindowRequest) => {
      finderElementsRef.current.set(windowId, element);
      setFinderWindows((current) => {
        const existing = current.find((item) => item.windowId === windowId);

        if (existing) {
          return current.map((item) =>
            item.windowId === windowId ? { ...item, title, phase: "minimizing" } : item,
          );
        }

        return [...current, { windowId, title, phase: "minimizing" }];
      });
      setAnnouncement(
        formatFinderMessage(isUbuntu ? messages.filesMinimized : messages.finderMinimized, title),
      );

      afterNextPaint(() => {
        const target = finderDockButtonsRef.current.get(windowId);

        if (!target) {
          setFinderWindows((current) => current.filter((item) => item.windowId !== windowId));
          return;
        }

        const activeAnimation = finderAnimationsRef.current.get(windowId);
        let animation: Animation;

        if (activeAnimation && activeAnimation.playbackRate < 0) {
          activeAnimation.playbackRate = 1;
          activeAnimation.play();
          animation = activeAnimation;
        } else {
          activeAnimation?.cancel();
          animation = createWindowMinimizeAnimation(element, target, `finder-genie-${windowId}`);
          finderAnimationsRef.current.set(windowId, animation);
        }

        watchFinderMinimize(windowId, animation);
        target.focus();
      });
    },
    [isUbuntu, messages.filesMinimized, messages.finderMinimized, watchFinderMinimize],
  );

  const minimizeSafari = useCallback(() => {
    const stage = stageRef.current;
    const dockButton = safariDockButtonRef.current;

    if (!stage || !dockButton) {
      return;
    }

    const activeAnimation = safariAnimationRef.current;

    if (activeAnimation && activeAnimation.playbackRate < 0) {
      activeAnimation.playbackRate = 1;
      activeAnimation.play();
    } else {
      activeAnimation?.cancel();
      safariAnimationRef.current = createWindowMinimizeAnimation(
        stage,
        dockButton,
        "safari-genie-minimize",
      );
    }

    setIsSafariMinimized(true);
    setAnnouncement(isUbuntu ? messages.firefoxMinimized : messages.safariMinimized);
    requestAnimationFrame(() => dockButton.focus());
  }, [isUbuntu, messages.firefoxMinimized, messages.safariMinimized]);

  const restoreSafari = useCallback(async () => {
    if (!isSafariMinimized) {
      return;
    }

    setIsSafariMinimized(false);
    setAnnouncement(isUbuntu ? messages.firefoxRestored : messages.safariRestored);

    const animation = safariAnimationRef.current;

    if (!animation) {
      return;
    }

    animation.playbackRate = -1;
    animation.play();

    try {
      await animation.finished;
    } catch {
      return;
    }

    if (safariAnimationRef.current === animation && animation.playbackRate < 0) {
      animation.cancel();
      safariAnimationRef.current = null;
    }
  }, [isSafariMinimized, isUbuntu, messages.firefoxRestored, messages.safariRestored]);

  const restoreFinder = useCallback(
    (finderWindow: FinderWindowRecord) => {
      const { windowId, title } = finderWindow;

      setFinderWindows((current) =>
        current.map((item) =>
          item.windowId === windowId ? { ...item, phase: "restoring" } : item,
        ),
      );

      afterNextPaint(() => {
        const animation = finderAnimationsRef.current.get(windowId);
        const element = finderElementsRef.current.get(windowId);

        const finishRestore = () => {
          animation?.cancel();
          finderAnimationsRef.current.delete(windowId);
          finderElementsRef.current.delete(windowId);
          setFinderWindows((current) => current.filter((item) => item.windowId !== windowId));
          setAnnouncement(
            formatFinderMessage(isUbuntu ? messages.filesRestored : messages.finderRestored, title),
          );
          afterNextPaint(() => element?.focus());
        };

        if (!animation) {
          finishRestore();
          return;
        }

        animation.playbackRate = -1;
        animation.play();
        void animation.finished
          .then(() => {
            if (
              finderAnimationsRef.current.get(windowId) === animation &&
              animation.playbackRate < 0
            ) {
              finishRestore();
            }
          })
          .catch(() => undefined);
      });
    },
    [isUbuntu, messages.filesRestored, messages.finderRestored],
  );

  const activateSafari = useCallback(() => {
    void restoreSafari().finally(focusSafari);
  }, [focusSafari, restoreSafari]);

  const activateFinder = useCallback(
    (finderWindow: FinderWindowRecord) => {
      void restoreSafari().then(() => restoreFinder(finderWindow));
    },
    [restoreFinder, restoreSafari],
  );

  return (
    <AppleDesktopContext.Provider
      value={{
        minimizeSafari,
        minimizeSafariLabel: isUbuntu ? messages.minimizeFirefox : messages.minimizeSafari,
        finderWindows,
        minimizeFinder,
        minimizeFinderLabel: messages.minimizeFinder,
      }}
    >
      <div
        data-apple-desktop
        data-system-desktop
        data-apple-desktop-state={isSafariMinimized ? "minimized" : "open"}
        className={cn(
          "system-desktop page-shell px-page-gutter text-foreground relative min-h-dvh overflow-x-hidden py-3 transition-colors duration-150 motion-reduce:transition-none sm:py-6",
          isSafariMinimized && "h-dvh overflow-hidden select-none",
        )}
      >
        <UbuntuTopPanel messages={ubuntuTopPanelMessages} />

        <div
          ref={stageRef}
          data-safari-window-stage
          data-safari-window-state={isSafariMinimized ? "minimized" : "open"}
          aria-hidden={isSafariMinimized ? true : undefined}
          inert={isSafariMinimized}
          className="apple-safari-window-stage max-w-shell mx-auto"
        >
          {children}
        </div>

        <nav
          aria-label={isUbuntu ? messages.ubuntuLauncherLabel : messages.dockLabel}
          data-system-launcher
          className="apple-dock fixed inset-x-0 z-40 flex justify-center px-4"
        >
          <div
            data-minimized-finder-count={finderWindows.length}
            data-system-launcher-tray
            className="border-line-strong pointer-events-auto flex min-h-18 max-w-[calc(100vw-2rem)] items-center overflow-x-auto rounded-[1.55rem] border bg-[color-mix(in_srgb,var(--system-chrome)_68%,transparent)] px-2.5 py-2 shadow-[0_16px_38px_rgb(0_0_0/35%),inset_0_1px_rgb(255_255_255/65%)] backdrop-blur-2xl"
          >
            <button
              ref={safariDockButtonRef}
              type="button"
              onClick={activateSafari}
              aria-label={
                isSafariMinimized
                  ? isUbuntu
                    ? messages.restoreFirefox
                    : messages.restoreSafari
                  : isUbuntu
                    ? messages.focusFirefox
                    : messages.focusSafari
              }
              title={isUbuntu ? messages.firefoxApp : messages.safariApp}
              data-safari-dock-button
              data-safari-state={isSafariMinimized ? "minimized" : "open"}
              className="group/dock focus-visible:outline-focus relative grid size-14 shrink-0 place-items-center rounded-2xl transition-transform duration-200 hover:-translate-y-1 focus-visible:-translate-y-1 focus-visible:outline-3 focus-visible:outline-offset-3 active:translate-y-0 motion-reduce:transition-none"
            >
              <span data-apple-launcher-icon>
                <SafariAppIcon />
              </span>
              <span
                data-ubuntu-launcher-icon
                aria-hidden="true"
                className="grid size-12 place-items-center rounded-xl bg-[linear-gradient(145deg,#ffffff,#e9e5e2)] shadow-[0_5px_12px_rgb(0_0_0/30%),inset_0_1px_rgb(255_255_255)]"
              >
                <FirefoxMark className="size-10" />
              </span>
              <span
                aria-hidden="true"
                data-launcher-running-indicator
                className="absolute -bottom-1 size-1 rounded-full bg-[var(--system-chrome-text)] opacity-80"
              />
              <span data-ubuntu-launcher-label>{messages.firefoxApp}</span>
            </button>

            <div
              data-ubuntu-launcher-shortcuts
              role="group"
              aria-label={messages.launcherShortcuts}
            >
              {ubuntuLauncherItems.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={item.active ? "page" : undefined}
                  title={item.label}
                  data-ubuntu-launcher-shortcut={item.id}
                  className="focus-visible:outline-focus relative flex h-16 min-w-16 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-white transition-colors duration-150 hover:bg-white/12 focus-visible:outline-3 focus-visible:outline-offset-2 motion-reduce:transition-none"
                >
                  <UbuntuFolderIcon />
                  <span className="w-full truncate text-center font-sans text-[0.5625rem] leading-3 font-medium">
                    {item.label}
                  </span>
                </Link>
              ))}
            </div>

            {finderWindows.length > 0 ? (
              <>
                <span
                  aria-hidden="true"
                  data-launcher-separator
                  className="mx-1.5 h-10 w-px shrink-0 bg-[color-mix(in_srgb,var(--system-chrome-text)_22%,transparent)]"
                />
                <div
                  role="group"
                  aria-label={
                    isUbuntu ? messages.minimizedFilesWindows : messages.minimizedFinderWindows
                  }
                  data-minimized-window-group
                  className="flex shrink-0 items-center gap-0.5"
                >
                  {finderWindows.map((finderWindow) => (
                    <button
                      key={finderWindow.windowId}
                      ref={(element) => {
                        if (element) {
                          finderDockButtonsRef.current.set(finderWindow.windowId, element);
                        } else {
                          finderDockButtonsRef.current.delete(finderWindow.windowId);
                        }
                      }}
                      type="button"
                      onClick={() => activateFinder(finderWindow)}
                      aria-label={formatFinderMessage(
                        isUbuntu ? messages.restoreFiles : messages.restoreFinder,
                        finderWindow.title,
                      )}
                      title={finderWindow.title}
                      data-finder-dock-button={finderWindow.windowId}
                      data-finder-dock-state={finderWindow.phase}
                      className="group/folder focus-visible:outline-focus relative flex h-16 max-w-24 min-w-16 shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 transition-transform duration-200 hover:-translate-y-1 focus-visible:-translate-y-1 focus-visible:outline-3 focus-visible:outline-offset-3 active:translate-y-0 motion-reduce:transition-none"
                    >
                      <span data-apple-launcher-icon>
                        <FinderFolderIcon />
                      </span>
                      <span data-ubuntu-launcher-icon>
                        <UbuntuFolderIcon />
                      </span>
                      <span className="w-full truncate text-center font-sans text-[0.5625rem] leading-3 font-medium text-[var(--system-chrome-text)]">
                        {finderWindow.title}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            ) : null}

            <span data-ubuntu-launcher-apps aria-hidden="true">
              {Array.from({ length: 9 }, (_, index) => (
                <span key={index} />
              ))}
            </span>
          </div>
        </nav>

        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>
      </div>
    </AppleDesktopContext.Provider>
  );
}

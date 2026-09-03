"use client";

import {
  createContext,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { FirefoxMark } from "@/components/ui/firefox-mark";
import { EdgeMark } from "@/components/ui/edge-mark";
import { SystemClock } from "@/components/ui/system-clock";
import { UbuntuFolderIcon } from "@/components/ui/ubuntu-folder-icon";
import { WindowsFolderIcon } from "@/components/ui/windows-folder-icon";
import { WindowsStartIcon } from "@/components/ui/windows-start-icon";
import { useWorkspaceTabs } from "@/components/ui/workspace-tabs-provider";
import type { WorkspacePageId } from "@/content/pages";
import { cn } from "@/lib/cn";
import { createWindowMinimizeAnimation } from "@/lib/window-minimize-animation";
import { UbuntuTopPanel, type UbuntuTopPanelMessages } from "@/components/ui/ubuntu-top-panel";
import { useSystemTheme } from "@/components/ui/use-system-theme";
import { Link } from "@/i18n/navigation";
import type { AppPathname } from "@/i18n/metadata";

export type AppleDesktopMessages = {
  dockLabel: string;
  ubuntuLauncherLabel: string;
  windowsTaskbarLabel: string;
  launcherShortcuts: string;
  windowsStart: string;
  safariApp: string;
  firefoxApp: string;
  edgeApp: string;
  minimizeSafari: string;
  minimizeFirefox: string;
  minimizeEdge: string;
  restoreSafari: string;
  restoreFirefox: string;
  restoreEdge: string;
  focusSafari: string;
  focusFirefox: string;
  focusEdge: string;
  safariMinimized: string;
  firefoxMinimized: string;
  edgeMinimized: string;
  safariRestored: string;
  firefoxRestored: string;
  edgeRestored: string;
  minimizeFinder: string;
  restoreFinder: string;
  restoreFiles: string;
  restoreExplorer: string;
  finderMinimized: string;
  filesMinimized: string;
  explorerMinimized: string;
  finderRestored: string;
  filesRestored: string;
  explorerRestored: string;
  minimizedFinderWindows: string;
  minimizedFilesWindows: string;
  minimizedExplorerWindows: string;
};

export type SystemLauncherItem = {
  id: WorkspacePageId;
  label: string;
  href: { pathname: AppPathname; hash: string };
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
  activePage: WorkspacePageId;
  children: ReactNode;
  messages: AppleDesktopMessages;
  ubuntuTopPanelMessages: UbuntuTopPanelMessages;
  launcherItems: SystemLauncherItem[];
};

export function AppleDesktop({
  activePage,
  children,
  messages,
  ubuntuTopPanelMessages,
  launcherItems,
}: AppleDesktopProps) {
  const {
    actions: { openTab },
  } = useWorkspaceTabs();
  const systemTheme = useSystemTheme();
  const isUbuntu = systemTheme === "ubuntu";
  const isWindows = systemTheme === "windows";
  const [isSafariMinimized, setIsSafariMinimized] = useState(false);
  const [isWindowsStartOpen, setIsWindowsStartOpen] = useState(false);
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
      const pageContent = stageRef.current?.querySelector<HTMLElement>("#page-content");

      window.scrollTo(0, 0);
      pageContent?.focus({ preventScroll: true });
    });
  }, []);

  const focusWorkspaceSection = useCallback(() => {
    afterNextPaint(() => {
      const workspaceSection = stageRef.current?.querySelector<HTMLElement>("#workspace-section");

      workspaceSection?.scrollIntoView({ block: "start" });
      workspaceSection?.focus({ preventScroll: true });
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
        formatFinderMessage(
          isUbuntu
            ? messages.filesMinimized
            : isWindows
              ? messages.explorerMinimized
              : messages.finderMinimized,
          title,
        ),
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
    [
      isUbuntu,
      isWindows,
      messages.explorerMinimized,
      messages.filesMinimized,
      messages.finderMinimized,
      watchFinderMinimize,
    ],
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
    setAnnouncement(
      isUbuntu
        ? messages.firefoxMinimized
        : isWindows
          ? messages.edgeMinimized
          : messages.safariMinimized,
    );
    requestAnimationFrame(() => dockButton.focus());
  }, [
    isUbuntu,
    isWindows,
    messages.edgeMinimized,
    messages.firefoxMinimized,
    messages.safariMinimized,
  ]);

  const restoreSafari = useCallback(async () => {
    if (!isSafariMinimized) {
      return;
    }

    setIsSafariMinimized(false);
    setAnnouncement(
      isUbuntu
        ? messages.firefoxRestored
        : isWindows
          ? messages.edgeRestored
          : messages.safariRestored,
    );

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
  }, [
    isSafariMinimized,
    isUbuntu,
    isWindows,
    messages.edgeRestored,
    messages.firefoxRestored,
    messages.safariRestored,
  ]);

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
            formatFinderMessage(
              isUbuntu
                ? messages.filesRestored
                : isWindows
                  ? messages.explorerRestored
                  : messages.finderRestored,
              title,
            ),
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
    [
      isUbuntu,
      isWindows,
      messages.explorerRestored,
      messages.filesRestored,
      messages.finderRestored,
    ],
  );

  const activateSafari = useCallback(() => {
    openTab(activePage);
    void restoreSafari().finally(focusSafari);
  }, [activePage, focusSafari, openTab, restoreSafari]);

  const activateFinder = useCallback(
    (finderWindow: FinderWindowRecord) => {
      openTab(activePage);
      void restoreSafari().then(() => restoreFinder(finderWindow));
    },
    [activePage, openTab, restoreFinder, restoreSafari],
  );
  const activeFinderWindow = finderWindows[0];
  const activateLauncherItem = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, item: SystemLauncherItem) => {
      openTab(item.id);

      if (!item.active || !activeFinderWindow) {
        if (item.active && isSafariMinimized) {
          event.preventDefault();
          void restoreSafari().finally(focusWorkspaceSection);
        }

        return;
      }

      event.preventDefault();
      activateFinder(activeFinderWindow);
    },
    [
      activateFinder,
      activeFinderWindow,
      focusWorkspaceSection,
      isSafariMinimized,
      openTab,
      restoreSafari,
    ],
  );
  const isLauncherItemActive = (item: SystemLauncherItem) =>
    item.active && !activeFinderWindow && !isSafariMinimized;

  return (
    <AppleDesktopContext.Provider
      value={{
        minimizeSafari,
        minimizeSafariLabel: isUbuntu
          ? messages.minimizeFirefox
          : isWindows
            ? messages.minimizeEdge
            : messages.minimizeSafari,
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
          "system-desktop page-shell text-foreground relative min-h-dvh overflow-x-hidden p-2 transition-colors duration-150 motion-reduce:transition-none",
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
          className="apple-safari-window-stage"
        >
          {children}
        </div>

        <nav
          aria-label={
            isUbuntu
              ? messages.ubuntuLauncherLabel
              : isWindows
                ? messages.windowsTaskbarLabel
                : messages.dockLabel
          }
          data-system-launcher
          className="apple-dock fixed inset-x-0 z-40 flex justify-center px-4"
        >
          <div
            data-minimized-finder-count={finderWindows.length}
            data-system-launcher-tray
            tabIndex={0}
            className="border-line-strong focus-visible:outline-focus pointer-events-auto flex min-h-18 max-w-[calc(100vw-2rem)] items-center overflow-x-auto rounded-[1.55rem] border bg-[color-mix(in_srgb,var(--system-chrome)_68%,transparent)] px-2.5 py-2 shadow-[0_16px_38px_rgb(0_0_0/35%),inset_0_1px_rgb(255_255_255/65%)] backdrop-blur-2xl focus-visible:outline-3 focus-visible:outline-offset-3"
          >
            <div data-system-launcher-center className="contents">
              <div data-windows-start className="relative shrink-0">
                <button
                  type="button"
                  aria-label={messages.windowsStart}
                  title={messages.windowsStart}
                  aria-expanded={isWindowsStartOpen}
                  aria-controls="windows-start-menu"
                  onClick={() => setIsWindowsStartOpen((current) => !current)}
                  className="focus-visible:outline-focus grid size-11 place-items-center rounded-md text-[#0a84ff] transition-colors duration-150 hover:bg-[var(--windows-taskbar-hover)] focus-visible:outline-3 focus-visible:outline-offset-2 motion-reduce:transition-none"
                >
                  <WindowsStartIcon />
                </button>
                <div
                  id="windows-start-menu"
                  hidden={!isWindowsStartOpen}
                  className="absolute bottom-[calc(100%+0.75rem)] grid w-72 gap-1 rounded-[0.9rem] border border-[var(--windows-taskbar-line)] bg-[var(--windows-taskbar-surface)] p-3 text-[var(--system-chrome-text)] shadow-[0_1.5rem_4rem_rgb(0_0_0/35%)] backdrop-blur-2xl"
                >
                  <p className="px-2 py-1 font-sans text-xs font-semibold">
                    {messages.launcherShortcuts}
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {launcherItems.map((item) => (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={(event) => activateLauncherItem(event, item)}
                        aria-current={isLauncherItemActive(item) ? "page" : undefined}
                        className="focus-visible:outline-focus flex min-h-11 items-center gap-2 rounded-lg px-2 py-1.5 text-xs transition-colors hover:bg-[var(--windows-taskbar-hover)] focus-visible:outline-3 focus-visible:outline-offset-1 motion-reduce:transition-none"
                      >
                        <WindowsFolderIcon className="h-5 w-6 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <button
                ref={safariDockButtonRef}
                type="button"
                onClick={activateSafari}
                aria-label={
                  isSafariMinimized
                    ? isUbuntu
                      ? messages.restoreFirefox
                      : isWindows
                        ? messages.restoreEdge
                        : messages.restoreSafari
                    : isUbuntu
                      ? messages.focusFirefox
                      : isWindows
                        ? messages.focusEdge
                        : messages.focusSafari
                }
                title={
                  isUbuntu ? messages.firefoxApp : isWindows ? messages.edgeApp : messages.safariApp
                }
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
                <span data-windows-launcher-icon aria-hidden="true">
                  <EdgeMark className="size-9" />
                </span>
                <span
                  aria-hidden="true"
                  data-launcher-running-indicator
                  className="absolute -bottom-1 size-1 rounded-full bg-[var(--system-chrome-text)] opacity-80"
                />
                <span data-ubuntu-launcher-label>{messages.firefoxApp}</span>
                <span data-windows-launcher-label>{messages.edgeApp}</span>
              </button>

              <div
                data-ubuntu-launcher-shortcuts
                role="group"
                aria-label={messages.launcherShortcuts}
              >
                {launcherItems.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={(event) => activateLauncherItem(event, item)}
                    aria-current={isLauncherItemActive(item) ? "page" : undefined}
                    title={item.label}
                    data-ubuntu-launcher-shortcut={item.id}
                    className="focus-visible:outline-focus relative flex h-16 min-w-16 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-white transition-colors duration-150 hover:bg-white/12 focus-visible:outline-3 focus-visible:outline-offset-2 motion-reduce:transition-none"
                  >
                    <span data-apple-launcher-icon>
                      <FinderFolderIcon />
                    </span>
                    <span data-ubuntu-launcher-icon>
                      <UbuntuFolderIcon />
                    </span>
                    <span data-windows-launcher-icon>
                      <WindowsFolderIcon />
                    </span>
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
                      isUbuntu
                        ? messages.minimizedFilesWindows
                        : isWindows
                          ? messages.minimizedExplorerWindows
                          : messages.minimizedFinderWindows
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
                          isUbuntu
                            ? messages.restoreFiles
                            : isWindows
                              ? messages.restoreExplorer
                              : messages.restoreFinder,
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
                        <span data-windows-launcher-icon>
                          <WindowsFolderIcon />
                        </span>
                        <span className="w-full truncate text-center font-sans text-[0.5625rem] leading-3 font-medium text-[var(--system-chrome-text)]">
                          {finderWindow.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              ) : null}
            </div>

            <span data-ubuntu-launcher-apps aria-hidden="true">
              {Array.from({ length: 9 }, (_, index) => (
                <span key={index} />
              ))}
            </span>

            <span
              data-windows-taskbar-tray
              aria-hidden="true"
              className="ml-auto items-center gap-2 px-1 text-[var(--system-chrome-text)]"
            >
              <svg viewBox="0 0 20 20" className="size-3.5 fill-none stroke-current">
                <path
                  d="M3.5 8.5a9.5 9.5 0 0 1 13 0M6 11a5.8 5.8 0 0 1 8 0M8.6 13.6a2 2 0 0 1 2.8 0"
                  strokeLinecap="round"
                />
                <circle cx="10" cy="16" r="0.8" fill="currentColor" stroke="none" />
              </svg>
              <svg viewBox="0 0 20 20" className="size-3.5 fill-current">
                <path d="M3 8h3l4-3.5v11L6 12H3Zm9.2-.8a4 4 0 0 1 0 5.6l1 1a5.4 5.4 0 0 0 0-7.6Z" />
              </svg>
              <SystemClock mode="windows" />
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

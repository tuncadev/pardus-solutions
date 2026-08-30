"use client";

import { createContext, type ReactNode, useCallback, useContext, useRef, useState } from "react";
import { cn } from "@/lib/cn";

const DEFAULT_MINIMIZE_DURATION = 760 / 3;

function parseCssDuration(value: string) {
  const normalizedValue = value.trim();
  const duration = Number.parseFloat(normalizedValue);

  if (!Number.isFinite(duration)) {
    return DEFAULT_MINIMIZE_DURATION;
  }

  return normalizedValue.endsWith("ms") ? duration : duration * 1000;
}

function mix(start: number, end: number, progress: number) {
  return start + (end - start) * progress;
}

function createWindowTransform(
  translateX: number,
  translateY: number,
  scaleX: number,
  scaleY: number,
  skewX = 0,
  rotation = 0,
) {
  return `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotation}deg) skewX(${skewX}deg) scaleX(${scaleX}) scaleY(${scaleY})`;
}

function createMinimizeKeyframes(stage: HTMLElement, target: HTMLElement): Keyframe[] {
  const sourceBounds = stage.getBoundingClientRect();
  const targetBounds = target.getBoundingClientRect();
  const translateX =
    targetBounds.left + targetBounds.width / 2 - (sourceBounds.left + sourceBounds.width / 2);
  const translateY =
    targetBounds.top + targetBounds.height / 2 - (sourceBounds.top + sourceBounds.height / 2);
  const finalScaleX = Math.max(0.025, targetBounds.width / sourceBounds.width);
  const finalScaleY = Math.max(0.012, targetBounds.height / sourceBounds.height);

  return [
    {
      offset: 0,
      opacity: 1,
      transform: createWindowTransform(0, 0, 1, 1),
      easing: "cubic-bezier(0.22, 0.61, 0.36, 1)",
    },
    {
      offset: 0.2,
      opacity: 1,
      transform: createWindowTransform(
        translateX * 0.05,
        translateY * 0.05,
        0.98,
        0.95,
        -1.5,
        0.35,
      ),
      easing: "cubic-bezier(0.32, 0, 0.67, 0)",
    },
    {
      offset: 0.48,
      opacity: 0.98,
      transform: createWindowTransform(
        translateX * 0.32,
        translateY * 0.32,
        mix(1, finalScaleX, 0.2),
        mix(1, finalScaleY, 0.38),
        4.5,
        -0.9,
      ),
      easing: "cubic-bezier(0.65, 0, 0.35, 1)",
    },
    {
      offset: 0.76,
      opacity: 0.9,
      transform: createWindowTransform(
        translateX * 0.72,
        translateY * 0.72,
        mix(1, finalScaleX, 0.68),
        mix(1, finalScaleY, 0.76),
        -8,
        1.7,
      ),
      easing: "cubic-bezier(0.32, 0.72, 0, 1)",
    },
    {
      offset: 0.92,
      opacity: 0.55,
      transform: createWindowTransform(
        translateX * 0.94,
        translateY * 0.94,
        Math.max(finalScaleX * 2.2, 0.08),
        Math.max(finalScaleY * 2.8, 0.055),
        6,
        -2.25,
      ),
      easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
    },
    {
      offset: 1,
      opacity: 0,
      transform: createWindowTransform(translateX, translateY, finalScaleX, finalScaleY, 0, 0),
    },
  ];
}

export type AppleDesktopMessages = {
  dockLabel: string;
  safariApp: string;
  minimizeSafari: string;
  restoreSafari: string;
  focusSafari: string;
  safariMinimized: string;
  safariRestored: string;
};

type SafariWindowContextValue = {
  minimize: () => void;
  minimizeLabel: string;
};

const SafariWindowContext = createContext<SafariWindowContextValue | null>(null);

export function useSafariWindow() {
  const context = useContext(SafariWindowContext);

  if (!context) {
    throw new Error("useSafariWindow must be used inside AppleDesktop");
  }

  return context;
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

type AppleDesktopProps = {
  children: ReactNode;
  messages: AppleDesktopMessages;
};

export function AppleDesktop({ children, messages }: AppleDesktopProps) {
  const [isMinimized, setIsMinimized] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const stageRef = useRef<HTMLDivElement>(null);
  const dockButtonRef = useRef<HTMLButtonElement>(null);
  const minimizeAnimationRef = useRef<Animation | null>(null);

  const focusSafari = useCallback(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        stageRef.current?.querySelector<HTMLElement>("#page-content")?.focus();
      });
    });
  }, []);

  const minimize = useCallback(() => {
    const stage = stageRef.current;
    const dockButton = dockButtonRef.current;

    if (!stage || !dockButton) {
      return;
    }

    const activeAnimation = minimizeAnimationRef.current;

    if (activeAnimation && activeAnimation.playbackRate < 0) {
      activeAnimation.playbackRate = 1;
      activeAnimation.play();
    } else {
      activeAnimation?.cancel();

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const tokenDuration = parseCssDuration(
        getComputedStyle(stage).getPropertyValue("--motion-window-minimize"),
      );
      minimizeAnimationRef.current = stage.animate(createMinimizeKeyframes(stage, dockButton), {
        duration: reducedMotion ? 1 : tokenDuration,
        fill: "both",
        id: "safari-genie-minimize",
      });
    }

    setIsMinimized(true);
    setAnnouncement(messages.safariMinimized);
    requestAnimationFrame(() => dockButton.focus());
  }, [messages.safariMinimized]);

  const activateSafari = useCallback(() => {
    if (isMinimized) {
      setIsMinimized(false);
      setAnnouncement(messages.safariRestored);

      const animation = minimizeAnimationRef.current;

      if (animation) {
        animation.playbackRate = -1;
        animation.play();
        void animation.finished
          .then(() => {
            if (minimizeAnimationRef.current === animation && animation.playbackRate < 0) {
              animation.cancel();
              minimizeAnimationRef.current = null;
            }
          })
          .catch(() => undefined);
      }
    }

    focusSafari();
  }, [focusSafari, isMinimized, messages.safariRestored]);

  return (
    <SafariWindowContext.Provider value={{ minimize, minimizeLabel: messages.minimizeSafari }}>
      <div
        data-apple-desktop
        data-apple-desktop-state={isMinimized ? "minimized" : "open"}
        className={cn(
          "page-shell bg-canvas px-page-gutter text-foreground relative min-h-dvh overflow-x-hidden py-3 transition-colors duration-150 motion-reduce:transition-none sm:py-6",
          isMinimized && "h-dvh overflow-hidden select-none",
        )}
      >
        <div
          ref={stageRef}
          data-safari-window-stage
          data-safari-window-state={isMinimized ? "minimized" : "open"}
          aria-hidden={isMinimized ? true : undefined}
          inert={isMinimized}
          className="apple-safari-window-stage max-w-shell mx-auto"
        >
          {children}
        </div>

        <nav
          aria-label={messages.dockLabel}
          className="apple-dock fixed inset-x-0 z-40 flex justify-center px-4"
        >
          <div className="border-line-strong pointer-events-auto flex min-h-18 items-center rounded-[1.55rem] border bg-[color-mix(in_srgb,var(--system-chrome)_68%,transparent)] px-2.5 py-2 shadow-[0_16px_38px_rgb(0_0_0/35%),inset_0_1px_rgb(255_255_255/65%)] backdrop-blur-2xl">
            <button
              ref={dockButtonRef}
              type="button"
              onClick={activateSafari}
              aria-label={isMinimized ? messages.restoreSafari : messages.focusSafari}
              title={messages.safariApp}
              data-safari-dock-button
              data-safari-state={isMinimized ? "minimized" : "open"}
              className="group/dock focus-visible:outline-focus relative grid size-14 place-items-center rounded-2xl transition-transform duration-200 hover:-translate-y-1 focus-visible:-translate-y-1 focus-visible:outline-3 focus-visible:outline-offset-3 active:translate-y-0 motion-reduce:transition-none"
            >
              <SafariAppIcon />
              <span
                aria-hidden="true"
                className="absolute -bottom-1 size-1 rounded-full bg-[var(--system-chrome-text)] opacity-80"
              />
            </button>
          </div>
        </nav>

        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>
      </div>
    </SafariWindowContext.Provider>
  );
}

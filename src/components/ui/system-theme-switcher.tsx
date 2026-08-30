"use client";

import { useLayoutEffect } from "react";
import { getSystemThemeSnapshot, useSystemTheme } from "@/components/ui/use-system-theme";
import { defaultPalette, isPaletteId, palettes } from "@/lib/palettes";
import {
  isAvailableSystemThemeId,
  systemThemeChangeEvent,
  systemThemes,
  systemThemeStorageKey,
  type SystemThemeId,
} from "@/lib/system-themes";

export type SystemThemeSwitcherMessages = {
  legend: string;
  activeLabel: string;
  useLabel: string;
  unavailableLabel: string;
  systems: Record<SystemThemeId, string>;
};

function applySystemTheme(
  systemTheme: ReturnType<typeof getSystemThemeSnapshot>,
  persist: boolean,
) {
  document.documentElement.dataset.systemTheme = systemTheme;
  const currentPalette = document.documentElement.dataset.palette;
  const palette = isPaletteId(currentPalette) ? currentPalette : defaultPalette;
  const systemThemeColor = systemThemes.find(({ id }) => id === systemTheme)?.themeColor;
  const paletteColor =
    palettes.find(({ id }) => id === palette)?.themeColor ?? palettes[1].themeColor;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", systemThemeColor ?? paletteColor);

  if (persist) {
    try {
      window.localStorage.setItem(systemThemeStorageKey, systemTheme);
    } catch {
      // The system theme still applies for this page view when storage is unavailable.
    }
  }

  window.dispatchEvent(new Event(systemThemeChangeEvent));
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
      <path d="M15.7 3.2c-.9.1-2 .7-2.6 1.4-.6.7-1.1 1.8-.9 2.8 1 .1 2-.5 2.7-1.2.7-.8 1.1-1.9.8-3Zm3.2 12.6c-.4 1-1 2-1.7 3-.9 1.2-1.8 2.3-3.2 2.3-1.2 0-1.6-.8-3-.8s-1.9.8-3.1.8c-1.3 0-2.2-1.2-3.1-2.4-2.4-3.4-2.6-7.4-1.2-9.6 1-1.6 2.7-2.5 4.3-2.5 1.3 0 2.6.9 3.4.9.8 0 2.3-1.1 3.9-1 1.5.1 2.9.8 3.8 2-3.4 2-2.8 6.8-.2 7.3Z" />
    </svg>
  );
}

function UbuntuIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="3.5" r="2" />
      <circle cx="4.6" cy="16.2" r="2" />
      <circle cx="19.4" cy="16.2" r="2" />
      <path
        d="M8.1 5.2 6.6 7.4M4.8 12.7l2.5-.5m9.4 0 2.5.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      />
    </svg>
  );
}

function WindowsIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
      <path d="M3 4.1 10.7 3v8.2H3zm8.7-1.2L21 1.6v9.6h-9.3zM3 12.2h7.7V21L3 19.9zm8.7 0H21v10.2l-9.3-1.3z" />
    </svg>
  );
}

const systemIcons: Record<SystemThemeId, React.ReactNode> = {
  apple: <AppleIcon />,
  ubuntu: <UbuntuIcon />,
  windows: <WindowsIcon />,
};

export function SystemThemeSwitcher({ messages }: { messages: SystemThemeSwitcherMessages }) {
  const activeSystemTheme = useSystemTheme();

  useLayoutEffect(() => {
    let storedSystemTheme: string | null = null;

    try {
      storedSystemTheme = window.localStorage.getItem(systemThemeStorageKey);
      if (storedSystemTheme && !isAvailableSystemThemeId(storedSystemTheme)) {
        window.localStorage.removeItem(systemThemeStorageKey);
      }
    } catch {
      // Storage is optional; the approved Apple default remains available without it.
    }

    applySystemTheme(
      isAvailableSystemThemeId(storedSystemTheme) ? storedSystemTheme : getSystemThemeSnapshot(),
      false,
    );
  }, []);

  return (
    <div
      role="group"
      aria-label={messages.legend}
      className="m-0 flex min-w-max items-center gap-0.5 border-0 p-0"
    >
      {systemThemes.map((systemTheme) => {
        const { id, available } = systemTheme;
        const isActive = id === activeSystemTheme;
        const systemName = messages.systems[id];
        const accessibleLabel = isActive
          ? messages.activeLabel.replace("{system}", systemName)
          : available
            ? messages.useLabel.replace("{system}", systemName)
            : messages.unavailableLabel.replace("{system}", systemName);

        if (!available) {
          return (
            <button
              key={id}
              type="button"
              disabled
              aria-label={accessibleLabel}
              title={accessibleLabel}
              data-system-theme={id}
              className="relative grid size-11 shrink-0 cursor-not-allowed place-items-center rounded-xl border border-transparent text-[var(--system-chrome-muted)] opacity-65"
            >
              {systemIcons[id]}
            </button>
          );
        }

        return (
          <button
            key={id}
            type="button"
            aria-label={accessibleLabel}
            aria-pressed={isActive}
            title={accessibleLabel}
            data-system-theme={id}
            onClick={() => applySystemTheme(id, true)}
            className="group/system focus-visible:outline-focus relative grid size-11 shrink-0 place-items-center rounded-xl border border-transparent text-[var(--system-chrome-muted)] transition-colors duration-150 hover:bg-white/55 focus-visible:outline-3 focus-visible:outline-offset-1 aria-pressed:border-[var(--system-theme-accent)] aria-pressed:bg-white/80 aria-pressed:text-[var(--system-chrome-text)] aria-pressed:shadow-[0_2px_7px_rgb(0_0_0/12%)] motion-reduce:transition-none"
          >
            {systemIcons[id]}
            {isActive ? (
              <span
                aria-hidden="true"
                className="absolute right-1 bottom-1 size-1.5 rounded-full border border-white bg-[var(--system-theme-accent)]"
              />
            ) : null}
          </button>
        );
      })}
      <span className="sr-only" aria-live="polite">
        {messages.activeLabel.replace("{system}", messages.systems[activeSystemTheme])}
      </span>
    </div>
  );
}

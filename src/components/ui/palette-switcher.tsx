"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import {
  defaultPalette,
  isPaletteId,
  paletteChangeEvent,
  palettes,
  paletteStorageKey,
  type PaletteId,
} from "@/lib/palettes";

export type PaletteSwitcherMessages = {
  legend: string;
  palettes: Record<
    PaletteId,
    {
      label: string;
      useLabel: string;
      activeLabel: string;
    }
  >;
};

function getPaletteSnapshot(): PaletteId {
  const currentPalette = document.documentElement.dataset.palette;

  return isPaletteId(currentPalette) ? currentPalette : defaultPalette;
}

function getServerPaletteSnapshot(): PaletteId {
  return defaultPalette;
}

function subscribeToPalette(onStoreChange: () => void) {
  const handlePaletteChange = () => onStoreChange();
  const handleStorage = (event: StorageEvent) => {
    if (event.key === paletteStorageKey) onStoreChange();
  };

  window.addEventListener(paletteChangeEvent, handlePaletteChange);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(paletteChangeEvent, handlePaletteChange);
    window.removeEventListener("storage", handleStorage);
  };
}

function applyPalette(palette: PaletteId, persist: boolean) {
  document.documentElement.dataset.palette = palette;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute(
      "content",
      palettes.find(({ id }) => id === palette)?.themeColor ?? palettes[1].themeColor,
    );

  if (persist) {
    try {
      window.localStorage.setItem(paletteStorageKey, palette);
    } catch {
      // The palette still applies for this page view when storage is unavailable.
    }
  }

  window.dispatchEvent(new Event(paletteChangeEvent));
}

export function PaletteSwitcher({ messages }: { messages: PaletteSwitcherMessages }) {
  const activePalette = useSyncExternalStore(
    subscribeToPalette,
    getPaletteSnapshot,
    getServerPaletteSnapshot,
  );

  useLayoutEffect(() => {
    let storedPalette: string | null = null;

    try {
      storedPalette = window.localStorage.getItem(paletteStorageKey);
      if (storedPalette && !isPaletteId(storedPalette)) {
        window.localStorage.removeItem(paletteStorageKey);
      }
    } catch {
      // Storage is optional; the approved default remains available without it.
    }

    applyPalette(isPaletteId(storedPalette) ? storedPalette : getPaletteSnapshot(), false);
  }, []);

  return (
    <fieldset className="m-0 flex min-w-max items-center gap-0.5 border-0 p-0">
      <legend className="sr-only">{messages.legend}</legend>
      {palettes.map((palette) => {
        const isActive = activePalette === palette.id;
        const paletteMessages = messages.palettes[palette.id];

        return (
          <button
            key={palette.id}
            type="button"
            className="group focus-visible:outline-focus hover:bg-surface-raised aria-pressed:border-line-strong aria-pressed:bg-surface grid size-10 shrink-0 place-items-center rounded-full border border-transparent transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-1 sm:size-11"
            aria-label={paletteMessages.useLabel}
            aria-pressed={isActive}
            title={paletteMessages.label}
            onClick={() => applyPalette(palette.id, true)}
          >
            <span
              aria-hidden="true"
              data-palette-swatch={palette.id}
              className="border-line-strong group-aria-pressed:ring-accent group-aria-pressed:ring-offset-canvas size-4 rounded-full border bg-[var(--palette-swatch)] transition-transform duration-150 group-aria-pressed:scale-75 group-aria-pressed:ring-2 group-aria-pressed:ring-offset-2 sm:size-5"
            />
          </button>
        );
      })}
      <span className="sr-only" aria-live="polite">
        {messages.palettes[activePalette].activeLabel}
      </span>
    </fieldset>
  );
}

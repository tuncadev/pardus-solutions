"use client";

import { useSafariWindow } from "@/components/ui/apple-desktop";

export function SafariMinimizeButton() {
  const { minimize, minimizeLabel } = useSafariWindow();

  return (
    <button
      type="button"
      onClick={minimize}
      aria-label={minimizeLabel}
      title={minimizeLabel}
      data-safari-minimize
      className="group/minimize focus-visible:outline-focus grid size-7 place-items-center rounded-full focus-visible:outline-3 focus-visible:outline-offset-2"
    >
      <span className="relative grid size-3 place-items-center rounded-full border border-black/15 bg-[#febc2e] shadow-[inset_0_0_0_0.5px_rgb(255_255_255/18%)]">
        <span
          aria-hidden="true"
          className="h-px w-1.5 rounded-full bg-black/55 opacity-0 transition-opacity duration-150 group-hover/minimize:opacity-100 group-focus-visible/minimize:opacity-100 motion-reduce:transition-none"
        />
      </span>
    </button>
  );
}

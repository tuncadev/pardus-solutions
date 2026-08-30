"use client";

import { useSafariWindow } from "@/components/ui/apple-desktop";
import { WindowMinimizeButton } from "@/components/ui/window-minimize-button";

export function SafariMinimizeButton() {
  const { minimize, minimizeLabel } = useSafariWindow();

  return <WindowMinimizeButton label={minimizeLabel} onMinimize={minimize} target="safari" />;
}

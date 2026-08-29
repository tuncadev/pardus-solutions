import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { beforeEach, describe, expect, it } from "vitest";
import { defaultPalette, palettes, paletteStorageKey } from "@/lib/palettes";
import { PaletteSwitcher } from "./palette-switcher";

const messages = {
  legend: "Color theme",
  palettes: Object.fromEntries(
    palettes.map((palette) => [
      palette.id,
      {
        label: palette.label,
        useLabel: `Use ${palette.label} palette`,
        activeLabel: `${palette.label} palette active`,
      },
    ]),
  ) as ComponentProps<typeof PaletteSwitcher>["messages"]["palettes"],
} satisfies ComponentProps<typeof PaletteSwitcher>["messages"];

describe("PaletteSwitcher", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.dataset.palette = defaultPalette;
  });

  it("exposes every palette with an accessible pressed state", () => {
    render(<PaletteSwitcher messages={messages} />);

    for (const palette of palettes) {
      expect(screen.getByRole("button", { name: `Use ${palette.label} palette` })).toHaveAttribute(
        "aria-pressed",
        String(palette.id === defaultPalette),
      );
    }
  });

  it("updates the document palette and persists the choice", async () => {
    const user = userEvent.setup();
    render(<PaletteSwitcher messages={messages} />);

    const amberPalette = screen.getByRole("button", { name: "Use Amber palette" });
    await user.click(amberPalette);

    expect(document.documentElement).toHaveAttribute("data-palette", "amber");
    expect(window.localStorage.getItem(paletteStorageKey)).toBe("amber");
    expect(amberPalette).toHaveAttribute("aria-pressed", "true");
  });

  it("falls back safely when storage contains an unknown palette", async () => {
    window.localStorage.setItem(paletteStorageKey, "unknown");
    document.documentElement.dataset.palette = "unknown";

    render(<PaletteSwitcher messages={messages} />);

    await waitFor(() => {
      expect(document.documentElement).toHaveAttribute("data-palette", defaultPalette);
    });
    expect(window.localStorage.getItem(paletteStorageKey)).toBeNull();
  });

  it("supports native keyboard activation", async () => {
    const user = userEvent.setup();
    render(<PaletteSwitcher messages={messages} />);

    await user.tab();
    const nightPalette = screen.getByRole("button", { name: "Use Night palette" });
    expect(nightPalette).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(document.documentElement).toHaveAttribute("data-palette", "night");
  });
});

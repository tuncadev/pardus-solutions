import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { beforeEach, describe, expect, it } from "vitest";
import { defaultSystemTheme, systemThemeStorageKey, type SystemThemeId } from "@/lib/system-themes";
import { SystemThemeSwitcher } from "./system-theme-switcher";

const systemNames: Record<SystemThemeId, string> = {
  apple: "Apple",
  ubuntu: "Ubuntu",
  windows: "Windows 11",
};

const messages = {
  legend: "Interface style",
  activeLabel: "{system} interface style active",
  useLabel: "Use {system} interface style",
  unavailableLabel: "{system} interface style is not available yet",
  systems: systemNames,
} satisfies ComponentProps<typeof SystemThemeSwitcher>["messages"];

describe("SystemThemeSwitcher", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.dataset.systemTheme = defaultSystemTheme;
  });

  it("exposes Apple and Ubuntu as controls while Windows remains unavailable", () => {
    render(<SystemThemeSwitcher messages={messages} />);

    expect(screen.getByRole("button", { name: "Apple interface style active" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Use Ubuntu interface style" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(
      screen.getByRole("button", { name: "Windows 11 interface style is not available yet" }),
    ).toBeDisabled();
  });

  it("updates the root system theme and persists the choice", async () => {
    const user = userEvent.setup();
    render(<SystemThemeSwitcher messages={messages} />);

    await user.click(screen.getByRole("button", { name: "Use Ubuntu interface style" }));

    expect(document.documentElement).toHaveAttribute("data-system-theme", "ubuntu");
    expect(window.localStorage.getItem(systemThemeStorageKey)).toBe("ubuntu");
    expect(screen.getByRole("button", { name: "Ubuntu interface style active" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("removes an unavailable stored system theme and restores Apple", async () => {
    window.localStorage.setItem(systemThemeStorageKey, "windows");
    document.documentElement.dataset.systemTheme = "windows";

    render(<SystemThemeSwitcher messages={messages} />);

    await waitFor(() => {
      expect(document.documentElement).toHaveAttribute("data-system-theme", defaultSystemTheme);
    });
    expect(window.localStorage.getItem(systemThemeStorageKey)).toBeNull();
  });

  it("supports native keyboard activation", async () => {
    const user = userEvent.setup();
    render(<SystemThemeSwitcher messages={messages} />);

    await user.tab();
    expect(screen.getByRole("button", { name: "Apple interface style active" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Use Ubuntu interface style" })).toHaveFocus();
    await user.keyboard("{Enter}");

    expect(document.documentElement).toHaveAttribute("data-system-theme", "ubuntu");
  });
});

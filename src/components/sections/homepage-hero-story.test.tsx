import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import { HomepageHeroStory } from "./homepage-hero-story";

const story = {
  carouselLabel: "My story",
  continueReading: "Continue reading",
  restart: "Read from the beginning",
  previous: "Previous part",
  position: "Part {current} / {total}",
  slideLabel: "Story part {current} of {total}",
  slides: ["First chapter", "Second chapter", "Final chapter"],
};

describe("HomepageHeroStory", () => {
  test("moves through the narrative and returns to the beginning", async () => {
    const user = userEvent.setup();
    render(<HomepageHeroStory story={story} />);

    expect(screen.getByText("First chapter")).toBeVisible();
    expect(screen.getByText("First chapter")).not.toHaveAttribute("aria-hidden");
    expect(screen.getByText("Second chapter")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Final chapter")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Part 1 / 3")).toBeVisible();
    expect(screen.getByRole("button", { name: story.previous })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: story.continueReading }));
    expect(screen.getByText("Second chapter")).toBeVisible();
    expect(screen.getByText("Second chapter")).not.toHaveAttribute("aria-hidden");
    expect(screen.getByText("First chapter")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Part 2 / 3")).toBeVisible();

    await user.click(screen.getByRole("button", { name: story.continueReading }));
    await user.click(screen.getByRole("button", { name: story.restart }));
    expect(screen.getByText("First chapter")).toBeVisible();
  });

  test("supports arrow and boundary keys from its controls", async () => {
    const user = userEvent.setup();
    render(<HomepageHeroStory story={story} />);
    const next = screen.getByRole("button", { name: story.continueReading });

    next.focus();
    await user.keyboard("{End}");
    expect(screen.getByText("Final chapter")).toBeVisible();
    await user.keyboard("{Home}");
    expect(screen.getByText("First chapter")).toBeVisible();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByText("Second chapter")).toBeVisible();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByText("First chapter")).toBeVisible();
  });
});

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PreviewPlayerBar } from "@/components/create/preview-player-bar";

describe("PreviewPlayerBar", () => {
  it("hides skip controls until there is a previous or next song", () => {
    render(
      <PreviewPlayerBar
        title="Море"
        coverId="gen-1"
        current={12}
        duration={125}
        playing
        onToggle={vi.fn()}
        onSeek={vi.fn()}
      />,
    );

    expect(screen.queryByRole("button", { name: "Предыдущая" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Следующая" })).not.toBeInTheDocument();
    const play = screen.getByRole("button", { name: "Пауза: Море" });
    expect(play).toBeInTheDocument();
    expect(play.className).toContain("lp-accent-gradient");
  });

  it("keeps the play control white until the song is playing", () => {
    render(
      <PreviewPlayerBar
        title="Море"
        coverId="gen-1"
        current={0}
        duration={125}
        playing={false}
        onToggle={vi.fn()}
        onSeek={vi.fn()}
      />,
    );

    const play = screen.getByRole("button", { name: "Слушать: Море" });
    expect(play.className).not.toContain("lp-accent-gradient");
    expect(play.className).toContain("bg-text-primary");
  });
});

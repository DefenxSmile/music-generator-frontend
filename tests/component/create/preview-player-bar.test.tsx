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
    expect(screen.getByRole("button", { name: "Пауза: Море" })).toBeInTheDocument();
  });
});

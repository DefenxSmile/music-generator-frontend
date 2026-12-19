import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MediaFrame } from "@/components/ui/media-frame";
import { coverTone } from "@/utils/song-visual";

describe("coverTone", () => {
  it("gives a stable wash for the same song", () => {
    expect(coverTone("preview-variant-1")).toEqual(coverTone("preview-variant-1"));
    expect(coverTone("preview-variant-1").backgroundImage).toContain("linear-gradient");
  });
});

describe("MediaFrame", () => {
  it("keeps the wash and duration without a letter mark", () => {
    render(
      <MediaFrame
        toneId="preview-variant-1"
        corner="2:32"
        onClick={() => undefined}
        label="Слушать: Море"
      />,
    );
    const button = screen.getByRole("button", { name: "Слушать: Море" });
    expect(button).toBeInTheDocument();
    expect(screen.getByText("2:32")).toBeInTheDocument();
    expect(screen.queryByText("Море")).toBeNull();
    expect(button.getAttribute("style") ?? "").toContain("linear-gradient");
  });

  it("shows three equalizer bars on a busy cover instead of a spinner", () => {
    const { container } = render(<MediaFrame toneId="preview-variant-1" busy />);
    expect(container.querySelector(".lp-eq")).not.toBeNull();
    expect(container.querySelectorAll(".lp-eq-bar")).toHaveLength(3);
    expect(container.querySelector(".lp-spin")).toBeNull();
  });

  it("uses the genre still when the tone is a style chip", () => {
    const { container } = render(
      <MediaFrame toneId="pop" busy onClick={() => undefined} label="Слушать: Поп" />,
    );
    const picture = container.querySelector("img");
    expect(picture?.getAttribute("src")).toBe("/assets/covers/pop.webp");
    expect(container.querySelector(".lp-eq")).not.toBeNull();
  });

  it("centers play on a still cover and breathes it while playing", () => {
    const { rerender } = render(
      <MediaFrame toneId="preview-variant-1" onClick={() => undefined} label="Слушать: Море" />,
    );
    const still = screen.getByRole("button", { name: "Слушать: Море" });
    expect(still.className).not.toContain("lp-cover-live");
    expect(still.getAttribute("aria-pressed")).toBe("false");

    rerender(
      <MediaFrame
        playing
        toneId="preview-variant-1"
        onClick={() => undefined}
        label="Пауза: Море"
      />,
    );
    const live = screen.getByRole("button", { name: "Пауза: Море" });
    expect(live.className).toContain("lp-cover-live");
    expect(live.getAttribute("aria-pressed")).toBe("true");
  });
});

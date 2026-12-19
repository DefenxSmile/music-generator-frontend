import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ComposerField } from "@/components/create/composer-field";

describe("ComposerField", () => {
  it("caps lyrics growth so the field can scroll instead of eating the panel", () => {
    render(
      <ComposerField
        id="song-lyrics"
        label="Текст песни"
        value={"строка\n".repeat(40)}
        placeholder=""
        minHeightClass="min-h-16"
        maxHeightClass="max-h-48"
        onChange={() => undefined}
        onKeyDown={() => undefined}
      />,
    );

    const field = screen.getByRole("textbox", { name: "Текст песни" });
    expect(field.className).toContain("max-h-48");
    expect(field.className).toContain("overscroll-contain");
  });

  it("sets idea type larger than a lyrics field", () => {
    render(
      <ComposerField
        id="song-idea"
        label="О чём песня"
        value=""
        placeholder=""
        minHeightClass="min-h-28"
        onChange={() => undefined}
        onKeyDown={() => undefined}
        idea
      />,
    );

    expect(screen.getByRole("textbox", { name: "О чём песня" }).className).toContain("lp-idea-type");
  });

  it("keeps idea text flush when the writing sheet already pads the block", () => {
    render(
      <ComposerField
        id="song-idea"
        label="О чём песня"
        value=""
        placeholder=""
        minHeightClass="min-h-28"
        onChange={() => undefined}
        onKeyDown={() => undefined}
        hideLabel
        idea
        flush
      />,
    );

    const field = screen.getByRole("textbox", { name: "О чём песня" });
    expect(field.className).toContain("px-0");
    expect(field.className).not.toContain("px-3.5");
  });
});


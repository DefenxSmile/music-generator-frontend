import { describe, expect, it } from "vitest";
import { coverLayoutId, coverPalette, coverStageStyle, coverTone } from "@/utils/song-visual";

describe("coverPalette", () => {
  it("keeps the same wash for the same song", () => {
    expect(coverPalette("preview-variant-1")).toEqual(coverPalette("preview-variant-1"));
    expect(coverPalette("preview-variant-1").from).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe("coverTone", () => {
  it("paints the cover from the palette", () => {
    const { from, to } = coverPalette("preview-variant-1");
    expect(coverTone("preview-variant-1").backgroundImage).toBe(
      `linear-gradient(148deg, ${from}, ${to})`,
    );
  });
});

describe("coverStageStyle", () => {
  it("spills cover color into the room", () => {
    const { from } = coverPalette("preview-variant-1");
    expect(coverStageStyle("preview-variant-1").backgroundImage).toContain("radial-gradient");
    expect(coverStageStyle("preview-variant-1").backgroundImage).toContain(from);
  });
});

describe("coverLayoutId", () => {
  it("is stable for a song", () => {
    expect(coverLayoutId("gen-1")).toBe("cover-gen-1");
  });
});

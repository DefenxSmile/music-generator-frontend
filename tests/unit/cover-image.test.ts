import { afterEach, describe, expect, it, vi } from "vitest";
import { coverImageSrc } from "@/utils/cover-image";
import { SONG_STYLE_CHIPS } from "@/utils/song-styles";

describe("coverImageSrc", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("maps every style chip to a local still", () => {
    for (const chip of SONG_STYLE_CHIPS) {
      expect(coverImageSrc(chip.id)).toBe(`/assets/covers/${chip.id}.webp`);
    }
  });

  it("leaves unknown ids on the wash", () => {
    expect(coverImageSrc("preview-variant-1")).toBeUndefined();
    expect(coverImageSrc("gen-1")).toBeUndefined();
  });

  it("points the same filenames at a CDN origin when set", () => {
    vi.stubEnv("NEXT_PUBLIC_COVERS_BASE_URL", "https://cdn.example.com/covers/");
    expect(coverImageSrc("pop")).toBe("https://cdn.example.com/covers/pop.webp");
  });
});

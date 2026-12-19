import { afterEach, describe, expect, it } from "vitest";
import {
  applyPalette,
  isPaletteId,
  PALETTE_BOOT_SCRIPT,
  PALETTE_IDS,
  PALETTES,
  PALETTE_STORAGE_KEY,
  readStoredPalette,
} from "@/utils/palette";

afterEach(() => {
  document.documentElement.removeAttribute("data-palette");
  localStorage.removeItem(PALETTE_STORAGE_KEY);
});

describe("PALETTES", () => {
  it("gives coal a green room, not a gray button on charcoal", () => {
    const coal = PALETTES.find((item) => item.id === "coal");
    expect(coal?.canvas).toBe("#0c1410");
    expect(coal?.section).toBe("#142018");
  });

  it("gives light rooms a paper canvas and dark hairlines", () => {
    const gallery = PALETTES.find((item) => item.id === "gallery");
    const envelope = PALETTES.find((item) => item.id === "envelope");
    expect(gallery?.scheme).toBe("light");
    expect(gallery?.canvas).toBe("#f0e8ea");
    expect(envelope?.scheme).toBe("light");
    expect(envelope?.canvas).toBe("#e8e2d4");
    expect(PALETTES.filter((item) => item.scheme === "light")).toHaveLength(4);
  });
});

describe("isPaletteId", () => {
  it("accepts the lookbook ids and rejects noise", () => {
    expect(isPaletteId("gift")).toBe(true);
    expect(isPaletteId("iris")).toBe(true);
    expect(isPaletteId("now")).toBe(true);
    expect(isPaletteId("neon")).toBe(false);
    expect(isPaletteId(null)).toBe(false);
  });
});

describe("applyPalette", () => {
  it("paints a room and can return to the current app", () => {
    applyPalette("void");
    expect(document.documentElement.getAttribute("data-palette")).toBe("void");
    expect(localStorage.getItem(PALETTE_STORAGE_KEY)).toBe("void");
    expect(readStoredPalette()).toBe("void");

    applyPalette("now");
    expect(document.documentElement.getAttribute("data-palette")).toBeNull();
    expect(localStorage.getItem(PALETTE_STORAGE_KEY)).toBeNull();
    expect(readStoredPalette()).toBe("now");
  });
});

describe("PALETTE_BOOT_SCRIPT", () => {
  it("whitelists every applied room and skips the default", () => {
    for (const id of PALETTE_IDS) {
      if (id === "now") {
        expect(PALETTE_BOOT_SCRIPT).not.toContain(`|${id}|`);
        continue;
      }
      expect(PALETTE_BOOT_SCRIPT).toContain(id);
    }
  });
});

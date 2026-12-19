import { describe, expect, it } from "vitest";
import { resolveComposerMode } from "@/utils/composer-mode";

describe("resolveComposerMode", () => {
  it("keeps the stored simple mode when lyrics are empty", () => {
    expect(resolveComposerMode("", "simple")).toBe("simple");
    expect(resolveComposerMode("  ", "advanced")).toBe("advanced");
  });

  it("does not force advanced when leftover lyrics sit in the draft", () => {
    expect(resolveComposerMode("[Verse]\nстрока", "simple")).toBe("simple");
  });
});

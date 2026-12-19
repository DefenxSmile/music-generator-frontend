import { describe, expect, it } from "vitest";
import { songLine, songTitle } from "@/utils/song-label";
import type { Generation } from "@/types/generation";

function generation(partial: Partial<Generation> = {}): Generation {
  return {
    id: "gen-1",
    status: "READY",
    prompt: "поп про море",
    caption: "Море",
    lyrics: null,
    durationSeconds: 120,
    vocalLanguage: "ru",
    instrumental: false,
    errorCode: null,
    audioUrl: "https://example.com/a.mp3",
    audioUrlExpiresAt: null,
    expiresAt: null,
    createdAt: "2026-11-11T00:36:00Z",
    ...partial,
  };
}

describe("songTitle", () => {
  it("prefers caption, then the first prompt line", () => {
    expect(songTitle(generation())).toBe("Море");
    expect(songTitle(generation({ caption: null }))).toBe("поп про море");
    expect(songTitle(generation({ caption: "  ", prompt: "\n" }))).toBe("Новая песня");
  });
});

describe("songLine", () => {
  it("adds a lyric or idea only when it is not the title", () => {
    expect(songLine(generation())).toBe("поп про море");
    expect(songLine(generation({ caption: "поп про море" }))).toBe("");
    expect(songLine(generation({ lyrics: "[Verse]\nТихий берег" }))).toBe("Тихий берег");
  });
});

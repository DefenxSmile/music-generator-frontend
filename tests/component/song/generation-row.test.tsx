import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GenerationRow } from "@/components/song/generation-row";
import type { Generation } from "@/types/generation";

function generation(partial: Partial<Generation> = {}): Generation {
  return {
    id: "gen-1",
    status: "READY",
    prompt: "поп про море",
    caption: "Море",
    lyrics: null,
    durationSeconds: 125,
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

describe("GenerationRow", () => {
  it("always shows duration next to the title, and a line that is not the title", () => {
    render(
      <ul>
        <GenerationRow generation={generation()} href="/create?id=gen-1" />
      </ul>,
    );

    expect(screen.getByRole("link", { name: /Море/ })).toBeInTheDocument();
    expect(screen.getByText("2:05")).toBeInTheDocument();
    expect(screen.getByText("поп про море")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Море/ }).textContent).not.toMatch(/2026/);
  });
});

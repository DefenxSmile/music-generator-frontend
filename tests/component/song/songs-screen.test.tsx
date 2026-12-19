import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SongsScreen } from "@/components/song/songs-screen";
import { queryKeys } from "@/requests/query-keys";
import type { Generation } from "@/types/generation";

vi.mock("next/navigation", () => ({
  usePathname: () => "/generations",
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}));

vi.mock("@/hooks/use-session-status", () => ({
  useSessionStatus: () => "authenticated",
}));

vi.mock("@/hooks/use-signed-in-hint", () => ({
  useSignedInHint: () => true,
}));

const song: Generation = {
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
};

describe("SongsScreen", () => {
  it("uses the same page frame as tariffs", () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(queryKeys.generations, [song]);
    render(
      <QueryClientProvider client={client}>
        <SongsScreen />
      </QueryClientProvider>,
    );

    const main = screen.getByRole("main");
    expect(main).toHaveClass("px-4", "pb-16", "pt-10", "sm:pt-14");
    expect(main.firstElementChild).toHaveClass("mx-auto", "w-full", "max-w-5xl");
    expect(screen.getByRole("heading", { name: "Мои песни" })).toBeInTheDocument();
  });

  it("does not show expired songs", () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(queryKeys.generations, [{ ...song, status: "EXPIRED", audioUrl: null }]);
    render(
      <QueryClientProvider client={client}>
        <SongsScreen />
      </QueryClientProvider>,
    );

    expect(screen.queryByText(/истёк/i)).not.toBeInTheDocument();
    expect(screen.getByText("Пока нет песен.")).toBeInTheDocument();
  });
});

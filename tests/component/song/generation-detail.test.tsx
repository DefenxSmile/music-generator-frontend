import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GenerationDetail } from "@/components/song/generation-detail";
import { ApiError } from "@/requests/api-error";
import * as generations from "@/requests/generations";

vi.mock("next/navigation", () => ({
  usePathname: () => "/generations/song",
  useSearchParams: () => new URLSearchParams("id=gen-1"),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}));

vi.mock("@/hooks/use-session-status", () => ({
  useSessionStatus: () => "authenticated",
}));

vi.mock("@/hooks/use-signed-in-hint", () => ({
  useSignedInHint: () => true,
}));

vi.mock("@/requests/generations", () => ({
  fetchGeneration: vi.fn(),
  listGenerations: vi.fn(),
}));

describe("GenerationDetail", () => {
  it("does not show storage expiry copy", async () => {
    vi.mocked(generations.fetchGeneration).mockRejectedValue(
      new ApiError("Срок хранения трека истёк", 410, "EXPIRED"),
    );
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <GenerationDetail />
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Песни нет.")).toBeInTheDocument();
    expect(screen.queryByText(/истёк/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/хранения/i)).not.toBeInTheDocument();
  });
});

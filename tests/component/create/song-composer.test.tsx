import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SongComposer } from "@/components/create/song-composer";
import { emptySongDraft } from "@/utils/song-draft";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}));

vi.mock("@/hooks/use-session-status", () => ({
  useSessionStatus: () => "anonymous",
}));

vi.mock("@/hooks/use-create-generation", () => ({
  useCreateGeneration: () => ({
    mutate: vi.fn(),
    isPending: false,
    isError: false,
    error: null,
  }),
}));

describe("SongComposer", () => {
  it("keeps the create action immediately under the fields, with the panel continuing below", () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { container } = render(
      <QueryClientProvider client={client}>
        <SongComposer draft={emptySongDraft()} onDraft={() => undefined} />
      </QueryClientProvider>,
    );

    const idea = screen.getByRole("textbox", { name: "О чём песня" });
    const create = screen.getByRole("button", { name: "Создать песню" });
    const fill = container.querySelector("[data-composer-fill]");

    expect(fill).not.toBeNull();
    expect(idea.compareDocumentPosition(create) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(create.compareDocumentPosition(fill!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByText("О чём песня").className).toContain("lp-composer-label");
    expect(screen.getByText("Стили").className).toContain("lp-composer-label");
  });
});

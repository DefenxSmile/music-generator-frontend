import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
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
  afterEach(() => {
    sessionStorage.clear();
  });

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

  it("keeps the idea field on the same inset in simple and advanced", async () => {
    const user = userEvent.setup();
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <SongComposer
          draft={{ ...emptySongDraft(), idea: "песня про розы детским женским голосом" }}
          onDraft={() => undefined}
        />
      </QueryClientProvider>,
    );

    const simple = screen.getByRole("textbox", { name: "О чём песня" });
    expect(simple.className).toContain("px-0");
    expect(simple.className).toContain("min-h-36");

    await user.click(screen.getByRole("button", { name: "Расширенный" }));

    const advanced = screen.getByRole("textbox", { name: "О чём песня" });
    expect(advanced.className).toContain("px-0");
    expect(advanced.className).toContain("min-h-36");
    expect(advanced.className).toContain("text-[0.9375rem]");
    expect(screen.getByPlaceholderText("поп, гитара, тёплый вокал…").className).toContain(
      "text-[0.9375rem]",
    );
  });

  it("drops lyrics when switching to simple so the next song follows the idea", async () => {
    const user = userEvent.setup();
    const onDraft = vi.fn();
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    sessionStorage.setItem("lp_composer_mode", "advanced");
    render(
      <QueryClientProvider client={client}>
        <SongComposer
          draft={{
            ...emptySongDraft(),
            idea: "песня про розы",
            lyrics: "куплет про розы детским голосом",
          }}
          onDraft={onDraft}
        />
      </QueryClientProvider>,
    );

    expect(await screen.findByRole("textbox", { name: "Текст песни" })).toHaveValue(
      "куплет про розы детским голосом",
    );

    await user.click(screen.getByRole("button", { name: "Простой" }));
    expect(onDraft).toHaveBeenCalledWith(
      expect.objectContaining({ idea: "песня про розы", lyrics: "" }),
    );
  });
});

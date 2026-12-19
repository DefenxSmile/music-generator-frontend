import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PlansOffer } from "@/components/plans/plans-offer";

vi.mock("next/navigation", () => ({
  usePathname: () => "/plans",
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}));

vi.mock("@/hooks/use-session-status", () => ({
  useSessionStatus: () => "anonymous",
}));

vi.mock("@/hooks/use-signed-in-hint", () => ({
  useSignedInHint: () => false,
}));

describe("PlansOffer", () => {
  it("shows the three tariffs without preview disclaimers", () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <PlansOffer />
      </QueryClientProvider>,
    );

    expect(screen.getByRole("heading", { name: "Тарифы" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Выбрать тариф" })).toHaveLength(3);
    expect(screen.queryByText(/списывает/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/ещё не подключена/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Сначала одна песня/)).not.toBeInTheDocument();
    expect(screen.queryByText(/На балансе/)).not.toBeInTheDocument();
  });
});

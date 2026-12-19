import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SongStart } from "@/components/create/song-start";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe("SongStart", () => {
  it("opens with the spoken question and the writing-sheet idea type", () => {
    render(<SongStart />);

    const heading = screen.getByRole("heading", { name: "О чём будет песня?" });
    expect(heading.className).toContain("lp-home-question");
    expect(screen.queryByText("Опишите песню, которую хотите создать.")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Описание песни" }).className).toContain(
      "lp-home-idea",
    );
  });
});

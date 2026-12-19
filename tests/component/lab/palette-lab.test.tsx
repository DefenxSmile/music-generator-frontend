import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { PaletteLab } from "@/components/lab/palette-lab";
import { PALETTE_STORAGE_KEY } from "@/utils/palette";

afterEach(() => {
  document.documentElement.removeAttribute("data-palette");
  localStorage.removeItem(PALETTE_STORAGE_KEY);
});

describe("PaletteLab", () => {
  it("shows the rooms and paints the document when you try one", async () => {
    const user = userEvent.setup();
    render(<PaletteLab />);

    expect(screen.getByRole("heading", { name: "Палитры" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Вакуум" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Подарок" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Галерея" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Конверт" })).toBeInTheDocument();
    expect(screen.queryByText("Сейчас")).toBeInTheDocument();

    const voidRoom = screen.getByRole("heading", { name: "Вакуум" }).closest("article");
    expect(voidRoom).not.toBeNull();
    await user.click(voidRoom!.querySelector("button") as HTMLButtonElement);

    expect(document.documentElement.getAttribute("data-palette")).toBe("void");
    expect(screen.getByRole("button", { name: "Выбрано" })).toBeInTheDocument();
  });
});

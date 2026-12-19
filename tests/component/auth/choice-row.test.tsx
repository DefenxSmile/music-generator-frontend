import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChoiceRow } from "@/components/auth/choice-row";

describe("ChoiceRow", () => {
  it("marks the chosen chip without gold chrome", () => {
    render(
      <ChoiceRow
        legend="Зачем песня?"
        value="gift"
        options={[
          { value: "gift", label: "В подарок" },
          { value: "self", label: "Для себя" },
        ]}
        onChange={vi.fn()}
      />,
    );

    const chosen = screen.getByRole("button", { name: "В подарок" });
    expect(chosen).toHaveAttribute("aria-pressed", "true");
    expect(chosen.className).toContain("bg-bg-elevated");
    expect(chosen.className).not.toContain("border-accent");
  });
});

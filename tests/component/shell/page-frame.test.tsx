import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PageFrame } from "@/components/shell/page-frame";

describe("PageFrame", () => {
  it("uses the shared page width", () => {
    render(
      <PageFrame>
        <h1>Тарифы</h1>
      </PageFrame>,
    );

    const main = screen.getByRole("main");
    expect(main).toHaveClass("px-4", "pb-16", "pt-10", "sm:pt-14");
    expect(main.firstElementChild).toHaveClass("mx-auto", "w-full", "max-w-5xl");
    expect(screen.getByRole("heading", { name: "Тарифы" })).toBeInTheDocument();
  });
});

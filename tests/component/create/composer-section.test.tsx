import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ComposerSection } from "@/components/create/composer-section";

describe("ComposerSection", () => {
  it("shows a quiet summary when collapsed and expands on click", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <ComposerSection
        title="Стили"
        open={false}
        onOpenChange={onOpenChange}
        summary="поп, гитара"
      >
        <p>поле стиля</p>
      </ComposerSection>,
    );

    expect(screen.getByText("поп, гитара")).toBeInTheDocument();
    expect(screen.queryByText("поле стиля")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Стили/i }));
    expect(onOpenChange).toHaveBeenCalledWith(true);

    rerender(
      <ComposerSection title="Стили" open onOpenChange={onOpenChange} summary="поп, гитара">
        <p>поле стиля</p>
      </ComposerSection>,
    );
    expect(screen.getByText("поле стиля")).toBeInTheDocument();
  });

  it("uses the same inset as the simple idea block when open", () => {
    render(
      <ComposerSection title="О чём песня" open onOpenChange={() => undefined}>
        <p>поле</p>
      </ComposerSection>,
    );

    const header = screen.getByRole("button", { name: "О чём песня" });
    expect(header.className).toContain("pt-3.5");
    expect(header.className).toContain("pb-0");

    const body = screen.getByText("поле").parentElement;
    expect(body?.className).toContain("px-3.5");
    expect(body?.className).toContain("pb-3.5");
  });

  it("keeps the collapsed preview on the same type size and gap as an open field", () => {
    render(
      <ComposerSection
        title="О чём песня"
        open={false}
        onOpenChange={() => undefined}
        summary="песня про розы детским женским голосом"
      >
        <p>поле</p>
      </ComposerSection>,
    );

    const header = screen.getByRole("button", { name: /О чём песня/ });
    expect(header.className).toContain("py-3.5");
    const preview = screen.getByText("песня про розы детским женским голосом");
    expect(preview.className).toContain("mt-2");
    expect(preview.className).toContain("text-[0.9375rem]");
  });

  it("keeps the same label type open or collapsed", () => {
    const { rerender } = render(
      <ComposerSection title="О чём песня" open={false} onOpenChange={() => undefined}>
        <p>поле</p>
      </ComposerSection>,
    );

    expect(
      screen.getByRole("button", { name: "О чём песня" }).querySelector(".lp-composer-label"),
    ).not.toBeNull();

    rerender(
      <ComposerSection title="О чём песня" open onOpenChange={() => undefined}>
        <p>поле</p>
      </ComposerSection>,
    );

    expect(
      screen.getByRole("button", { name: "О чём песня" }).querySelector(".lp-composer-label"),
    ).not.toBeNull();
  });
});

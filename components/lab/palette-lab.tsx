"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import { PageFrame } from "@/components/shell/page-frame";
import { cn } from "@/utils/cn";
import {
  applyPalette,
  PALETTE_STORAGE_KEY,
  PALETTES,
  readStoredPalette,
  type PaletteId,
  type PalettePreview,
} from "@/utils/palette";

function Room({ palette }: { palette: PalettePreview }) {
  return (
    <div
      className="rounded-xl p-4"
      style={{
        backgroundColor: palette.canvas,
        color: palette.onAccent,
        boxShadow: `inset 0 -2.5rem 4rem ${palette.accent}33`,
      }}
    >
      <div className="rounded-[0.65rem] p-4" style={{ backgroundColor: palette.section }}>
        <div
          className="mb-4 h-14 rounded-lg"
          style={{ backgroundColor: palette.element, boxShadow: `inset 0 0 0 1px ${palette.canvas}` }}
        />
        <span
          className="inline-flex rounded-lg px-4 py-2 text-sm font-semibold"
          style={{
            color: palette.onAccent,
            backgroundImage: `linear-gradient(118deg, ${palette.accent} 0%, ${palette.accentMid} 46%, ${palette.accentWarm} 100%)`,
          }}
        >
          Создать песню
        </span>
      </div>
    </div>
  );
}

export function PaletteLab() {
  const [active, setActive] = useState<PaletteId>("now");

  useEffect(() => {
    setActive(readStoredPalette());
    function onStorage(event: StorageEvent) {
      if (event.key !== PALETTE_STORAGE_KEY) return;
      setActive(readStoredPalette());
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function choose(id: PaletteId) {
    applyPalette(id);
    setActive(id);
  }

  return (
    <PageFrame>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="lp-section-title">Палитры</h1>
        <Button href="/" variant="outline" size="sm">
          На главную
        </Button>
      </div>
      <p className="lp-body mt-3 max-w-2xl">
        Тёмные и светлые комнаты. Красятся стены, рамки и свет — не только кнопка.
        «Примерить», затем главная, создание и тарифы.
      </p>
      <ul className="mt-10 grid gap-6 sm:grid-cols-2">
        {PALETTES.map((palette) => {
          const selected = active === palette.id;
          return (
            <li key={palette.id}>
              <article
                className={cn(
                  "rounded-xl border border-overlay/10 bg-bg-card p-4",
                  selected && "border-accent/50",
                )}
              >
                <Room palette={palette} />
                <div className="mt-4 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold tracking-[-0.02em] text-text-primary">
                      {palette.name}
                    </h2>
                    <p className="mt-0.5 text-xs text-text-dim">{palette.source}</p>
                    <p className="mt-2 text-sm text-text-muted">{palette.note}</p>
                  </div>
                  <Button
                    type="button"
                    variant={selected ? "outline" : "primary"}
                    size="sm"
                    onClick={() => choose(palette.id)}
                  >
                    {selected ? "Выбрано" : "Примерить"}
                  </Button>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </PageFrame>
  );
}

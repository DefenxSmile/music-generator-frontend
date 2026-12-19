"use client";

import { useEffect } from "react";
import { applyPalette, PALETTE_STORAGE_KEY, readStoredPalette } from "@/utils/palette";

/** Keep the lookbook choice if another tab paints it. */
export function PaletteSync() {
  useEffect(() => {
    applyPalette(readStoredPalette());
    function onStorage(event: StorageEvent) {
      if (event.key !== PALETTE_STORAGE_KEY) return;
      applyPalette(readStoredPalette());
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  return null;
}

import type { CSSProperties } from "react";

/** Cover washes: clear hue on top, dark stop below — no muddy mid-gray. */
const TONES = [
  { from: "#e08a3a", to: "#3a180c" },
  { from: "#2f9a8e", to: "#0c2428" },
  { from: "#d45a72", to: "#2e1018" },
  { from: "#6a82c4", to: "#141c34" },
  { from: "#c47a3a", to: "#28140a" },
  { from: "#8a5ab8", to: "#1e1028" },
] as const;

function hash(seed: string): number {
  let value = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    value ^= seed.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

export function coverPalette(id: string): { from: string; to: string } {
  return TONES[hash(id) % TONES.length];
}

/** Stable tint for a song until a real picture replaces the frame. */
export function coverTone(id: string): { backgroundImage: string } {
  const { from, to } = coverPalette(id);
  return { backgroundImage: `linear-gradient(148deg, ${from}, ${to})` };
}

/** Soft room light from the cover — Apple Music / Spotify trick, our tones. */
export function coverStageStyle(id: string): CSSProperties {
  const { from } = coverPalette(id);
  return {
    backgroundImage: `radial-gradient(85% 80% at 12% 18%, color-mix(in srgb, ${from} 28%, transparent), transparent 68%)`,
  };
}

export function coverLayoutId(songId: string): string {
  return `cover-${songId}`;
}

export function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

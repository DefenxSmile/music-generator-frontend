import { SONG_STYLE_CHIPS } from "@/utils/song-styles";

/**
 * Local genre stills in `public/assets/covers`.
 * Set NEXT_PUBLIC_COVERS_BASE_URL to a CDN origin (no trailing slash) to swap the host;
 * filenames stay `{id}.webp`.
 */
const COVER_FILE = Object.fromEntries(
  SONG_STYLE_CHIPS.map((chip) => [chip.id, `${chip.id}.webp`] as const),
) as Record<string, string>;

export function coverImageSrc(coverId: string): string | undefined {
  const file = COVER_FILE[coverId];
  if (!file) return undefined;
  const cdn = process.env.NEXT_PUBLIC_COVERS_BASE_URL?.replace(/\/$/, "");
  if (cdn) return `${cdn}/${file}`;
  return `/assets/covers/${file}`;
}

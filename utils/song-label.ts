import type { Generation } from "@/types/generation";

function clip(value: string, max: number): string {
  return value.length > max ? `${value.slice(0, max).trimEnd()}…` : value;
}

function firstLine(value: string): string {
  return (
    value
      .split("\n")
      .map((part) => part.trim())
      .find((part) => part && !part.startsWith("[")) ?? ""
  );
}

/** Visible song name: caption, else the first idea line. */
export function songTitle(generation: Pick<Generation, "caption" | "prompt">): string {
  const caption = generation.caption?.trim();
  if (caption) return clip(caption, 72);
  const line = firstLine(generation.prompt);
  if (!line) return "Новая песня";
  return clip(line, 72);
}

/** Idea, style, or lyric when it is not already the title. */
export function songLine(
  generation: Pick<Generation, "caption" | "prompt" | "lyrics">,
): string {
  const title = songTitle(generation);
  const lyric = firstLine(generation.lyrics ?? "");
  if (lyric && lyric !== title) return clip(lyric, 96);
  const idea = firstLine(generation.prompt);
  if (idea && idea !== title) return clip(idea, 96);
  return "";
}

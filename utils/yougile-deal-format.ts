import type { MarketingAttributionParams } from "@/types/marketing";
import type { ContentPlace, GiftOccasion, SongJob } from "@/types/qualification";
import {
  CONTENT_PLACE_OPTIONS,
  GIFT_OCCASION_OPTIONS,
  SONG_JOB_OPTIONS,
} from "@/utils/qualification";

export type YougileDealFields = {
  idea: string;
  email: string | null;
  javaUserId: string | null;
  songJob: SongJob | null;
  giftOccasion: GiftOccasion | null;
  contentPlace: ContentPlace | null;
  attribution: MarketingAttributionParams;
};

function optionLabel<T extends string>(
  options: ReadonlyArray<{ value: T; label: string }>,
  value: T | null,
): string | null {
  if (!value) return null;
  return options.find((option) => option.value === value)?.label ?? value;
}

function line(label: string, value: string | null | undefined): string | null {
  const text = value?.trim();
  if (!text) return null;
  return `**${label}:** ${text}`;
}

export function buildYougileDealTitle(fields: Pick<YougileDealFields, "email" | "idea">): string {
  const email = fields.email?.trim();
  if (email) return email;
  const idea = fields.idea.trim().replace(/\s+/g, " ");
  if (idea) return idea.length > 60 ? `${idea.slice(0, 57)}…` : idea;
  return "Лид";
}

export function buildYougileDealDescription(fields: YougileDealFields): string {
  const utm = Object.entries(fields.attribution)
    .filter(([, value]) => typeof value === "string" && value.trim())
    .map(([key, value]) => `**${key}:** ${value!.trim()}`);

  return [
    line("Идея", fields.idea),
    line("Почта", fields.email),
    line("java_user_id", fields.javaUserId),
    line("Зачем", optionLabel(SONG_JOB_OPTIONS, fields.songJob)),
    line("Повод", optionLabel(GIFT_OCCASION_OPTIONS, fields.giftOccasion)),
    line("Куда", optionLabel(CONTENT_PLACE_OPTIONS, fields.contentPlace)),
    ...utm,
  ]
    .filter(Boolean)
    .join("\n\n");
}

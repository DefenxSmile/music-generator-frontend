import type { AttributionKey } from "@/types/marketing";
import { ATTRIBUTION_QUERY_KEYS } from "@/types/marketing";
import type { ContentPlace, GiftOccasion, SongJob } from "@/types/qualification";
import type { YougileLeadPayload } from "@/types/yougile-lead";
import { isYougileAutoPromoteStage } from "@/utils/yougile-funnel-stage";

const SONG_JOBS: ReadonlyArray<SongJob> = ["gift", "self", "content", "release"];
const GIFT_OCCASIONS: ReadonlyArray<GiftOccasion> = ["birthday", "love", "joke", "other"];
const CONTENT_PLACES: ReadonlyArray<ContentPlace> = ["clip", "post", "ad"];

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asNullableString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function pickEnum<T extends string>(value: unknown, allowed: ReadonlyArray<T>): T | null {
  return typeof value === "string" && allowed.includes(value as T) ? (value as T) : null;
}

function readAttribution(value: unknown): YougileLeadPayload["attribution"] {
  if (!value || typeof value !== "object") return {};
  const record = value as Record<string, unknown>;
  const attribution: YougileLeadPayload["attribution"] = {};
  for (const key of ATTRIBUTION_QUERY_KEYS) {
    const item = record[key];
    if (typeof item === "string" && item.trim()) {
      attribution[key as AttributionKey] = item.trim();
    }
  }
  return attribution;
}

export function parseYougileLeadPayload(value: unknown): YougileLeadPayload | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (typeof record.stage !== "string" || !isYougileAutoPromoteStage(record.stage)) {
    return null;
  }
  return {
    stage: record.stage,
    taskId: asNullableString(record.taskId),
    idea: asString(record.idea).slice(0, 2000),
    email: asNullableString(record.email),
    javaUserId: asNullableString(record.javaUserId),
    songJob: pickEnum(record.songJob, SONG_JOBS),
    giftOccasion: pickEnum(record.giftOccasion, GIFT_OCCASIONS),
    contentPlace: pickEnum(record.contentPlace, CONTENT_PLACES),
    attribution: readAttribution(record.attribution),
    skipped: record.skipped === true,
  };
}

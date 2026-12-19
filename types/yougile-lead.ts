import type { MarketingAttributionParams } from "@/types/marketing";
import type { ContentPlace, GiftOccasion, SongJob } from "@/types/qualification";
import type { YougileAutoPromoteStage } from "@/utils/yougile-funnel-stage";

export type YougileLeadPayload = {
  stage: YougileAutoPromoteStage;
  taskId: string | null;
  idea: string;
  email: string | null;
  javaUserId: string | null;
  songJob: SongJob | null;
  giftOccasion: GiftOccasion | null;
  contentPlace: ContentPlace | null;
  attribution: MarketingAttributionParams;
  /** True when the person closed qualification with «Пропустить». */
  skipped: boolean;
};

export type YougileLeadSyncResult =
  | { kind: "created"; taskId: string }
  | { kind: "updated"; taskId: string }
  | {
      kind: "skipped";
      reason:
        "not_configured" | "missing_task_id" | "already_at_or_past" | "reject_locked" | "invalid";
    }
  | { kind: "upstream_error"; detail: string };

export type YougileLeadClientResponse = {
  taskId: string | null;
  skipped?: string;
};

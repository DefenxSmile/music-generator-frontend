import type { MarketingAttributionParams } from "@/types/marketing";
import type { ContentPlace, GiftOccasion, SongJob } from "@/types/qualification";
import type { YougileFunnelStage } from "@/utils/yougile-funnel-stage";

/**
 * Local lead snapshot. YouGile reads it through same-origin `POST /api/crm/yougile`.
 * Nothing here is sent to the Java API. Excel and the Metrika pixel are still later.
 */
export type LeadStep =
  "idea" | "auth" | "signup" | "qualified" | "generation" | "active" | "payment";

export type RememberLeadInput = {
  javaUserId?: string | null;
  idea?: string;
  email?: string | null;
  skipped?: boolean;
};

export type LeadSnapshot = {
  savedAt: string;
  step: LeadStep;
  idea: string;
  songJob: SongJob | null;
  giftOccasion: GiftOccasion | null;
  contentPlace: ContentPlace | null;
  javaUserId: string | null;
  email: string | null;
  attribution: MarketingAttributionParams;
  yougileTaskId: string | null;
  yougileStage: YougileFunnelStage | null;
  qualificationSkipped: boolean | null;
};

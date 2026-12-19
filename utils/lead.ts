import type { LeadSnapshot, LeadStep, RememberLeadInput } from "@/types/lead";
import { readHeroIdea } from "@/utils/hero-idea";
import { readMarketingAttribution } from "@/utils/marketing-attribution";
import { readContentPlace, readGiftOccasion, readSongJob } from "@/utils/qualification";
import { prefixedKey } from "@/utils/storage-prefix";
import type { YougileAutoPromoteStage, YougileFunnelStage } from "@/utils/yougile-funnel-stage";

const LEAD_KEY = prefixedKey("lead");

const LEAD_STEP_RANK: Readonly<Record<LeadStep, number>> = {
  idea: 1,
  auth: 2,
  signup: 3,
  qualified: 4,
  generation: 5,
  active: 6,
  payment: 7,
};

const LEAD_TO_YOUGILE: Partial<Record<LeadStep, YougileAutoPromoteStage>> = {
  idea: "idea",
  signup: "signup",
  qualified: "new",
  generation: "generation",
  active: "active",
  payment: "payment",
};

export function rememberLead(step: LeadStep, input: RememberLeadInput = {}): void {
  if (typeof window === "undefined") return;
  const previous = readLead();
  const snapshot: LeadSnapshot = {
    savedAt: new Date().toISOString(),
    step: higherLeadStep(previous?.step, step),
    idea: input.idea ?? previous?.idea ?? readHeroIdea(),
    songJob: readSongJob(),
    giftOccasion: readGiftOccasion(),
    contentPlace: readContentPlace(),
    javaUserId: input.javaUserId ?? previous?.javaUserId ?? null,
    email: input.email ?? previous?.email ?? null,
    attribution: readMarketingAttribution(),
    yougileTaskId: previous?.yougileTaskId ?? null,
    yougileStage: previous?.yougileStage ?? null,
    qualificationSkipped:
      input.skipped === undefined ? (previous?.qualificationSkipped ?? null) : input.skipped,
  };
  window.localStorage.setItem(LEAD_KEY, JSON.stringify(snapshot));
  const yougileStage = LEAD_TO_YOUGILE[step];
  if (yougileStage) {
    void import("@/utils/yougile-lead-sync").then((mod) =>
      mod.promoteYougileLead(yougileStage, snapshot),
    );
  }
}

export function readLead(): LeadSnapshot | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(LEAD_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<LeadSnapshot>;
    if (!parsed || typeof parsed.step !== "string") return null;
    return {
      savedAt: typeof parsed.savedAt === "string" ? parsed.savedAt : "",
      step: parsed.step as LeadStep,
      idea: typeof parsed.idea === "string" ? parsed.idea : "",
      songJob: parsed.songJob ?? null,
      giftOccasion: parsed.giftOccasion ?? null,
      contentPlace: parsed.contentPlace ?? null,
      javaUserId: parsed.javaUserId ?? null,
      email: parsed.email ?? null,
      attribution: parsed.attribution ?? {},
      yougileTaskId: parsed.yougileTaskId ?? null,
      yougileStage: parsed.yougileStage ?? null,
      qualificationSkipped:
        typeof parsed.qualificationSkipped === "boolean" ? parsed.qualificationSkipped : null,
    };
  } catch {
    return null;
  }
}

export function attachYougileTask(taskId: string, stage: YougileFunnelStage): void {
  if (typeof window === "undefined") return;
  const previous = readLead();
  if (!previous) return;
  const snapshot: LeadSnapshot = {
    ...previous,
    yougileTaskId: taskId,
    yougileStage: stage,
  };
  window.localStorage.setItem(LEAD_KEY, JSON.stringify(snapshot));
}

function higherLeadStep(previous: LeadStep | undefined, next: LeadStep): LeadStep {
  if (!previous) return next;
  return LEAD_STEP_RANK[next] >= LEAD_STEP_RANK[previous] ? next : previous;
}

import type { LeadSnapshot } from "@/types/lead";
import { postYougileLead } from "@/requests/yougile-lead";
import { attachYougileTask } from "@/utils/lead";
import type { YougileAutoPromoteStage } from "@/utils/yougile-funnel-stage";
import { getYougileFunnelStageRank } from "@/utils/yougile-funnel-stage";

/**
 * Fire-and-forget YouGile promote. Skips when the stored stage is already at or past the target.
 */
export async function promoteYougileLead(
  stage: YougileAutoPromoteStage,
  snapshot: LeadSnapshot,
): Promise<void> {
  const currentRank = snapshot.yougileStage ? getYougileFunnelStageRank(snapshot.yougileStage) : 0;
  if (snapshot.yougileTaskId && currentRank >= getYougileFunnelStageRank(stage)) {
    return;
  }
  const result = await postYougileLead({
    stage,
    taskId: snapshot.yougileTaskId,
    idea: snapshot.idea,
    email: snapshot.email,
    javaUserId: snapshot.javaUserId,
    songJob: snapshot.songJob,
    giftOccasion: snapshot.giftOccasion,
    contentPlace: snapshot.contentPlace,
    attribution: snapshot.attribution,
    skipped: snapshot.qualificationSkipped === true,
  });
  if (result.taskId && !result.skipped) {
    attachYougileTask(result.taskId, stage);
  }
}

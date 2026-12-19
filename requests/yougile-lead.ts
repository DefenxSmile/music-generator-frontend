import type { YougileLeadClientResponse, YougileLeadPayload } from "@/types/yougile-lead";

/** Same-origin Next route. Fail-open: missing route (Pages) or network must not throw. */
export async function postYougileLead(
  payload: YougileLeadPayload,
): Promise<YougileLeadClientResponse> {
  try {
    const response = await fetch("/api/crm/yougile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    if (!response.ok) {
      return { taskId: payload.taskId, skipped: `http_${response.status}` };
    }
    const body = (await response.json()) as Partial<YougileLeadClientResponse>;
    const taskId =
      typeof body.taskId === "string" && body.taskId.trim() ? body.taskId.trim() : null;
    return {
      taskId,
      skipped: typeof body.skipped === "string" ? body.skipped : undefined,
    };
  } catch {
    return { taskId: payload.taskId, skipped: "network" };
  }
}

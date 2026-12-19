import type { YougileLeadPayload, YougileLeadSyncResult } from "@/types/yougile-lead";
import {
  readYougileApiKey,
  readYougileAssigneeIds,
  readYougileColumnIds,
  yougileCrmConfigured,
} from "@/utils/yougile-columns";
import { buildYougileDealDescription, buildYougileDealTitle } from "@/utils/yougile-deal-format";
import {
  canAutoPromoteYougileStage,
  columnIdForStage,
  resolveYougileFunnelStage,
} from "@/utils/yougile-funnel-stage";

const YOUGILE_API_BASE = "https://yougile.com/api-v2";
const YOUGILE_REQUEST_TIMEOUT_MS = 5_000;

type CreateTaskResponse = {
  readonly id?: string;
};

type TaskReadResponse = {
  readonly id?: string;
  readonly columnId?: string;
};

/**
 * Best-effort YouGile «Воронка» writes. Fail-open: callers must not throw into product flows.
 */
export async function promoteYougileDeal(
  payload: YougileLeadPayload,
): Promise<YougileLeadSyncResult> {
  if (!yougileCrmConfigured()) {
    return { kind: "skipped", reason: "not_configured" };
  }

  const columns = readYougileColumnIds();
  const targetColumnId = columnIdForStage(payload.stage, columns);
  if (!targetColumnId) {
    return { kind: "skipped", reason: "not_configured" };
  }

  const title = buildYougileDealTitle(payload);
  const description = buildYougileDealDescription(payload);
  const existingTaskId = payload.taskId?.trim() ?? "";

  if (!existingTaskId) {
    return createTask({
      columnId: targetColumnId,
      title,
      description,
    });
  }

  return moveDealForward({
    taskId: existingTaskId,
    targetStage: payload.stage,
    title,
    description,
  });
}

async function moveDealForward(params: {
  taskId: string;
  targetStage: YougileLeadPayload["stage"];
  title: string;
  description: string;
}): Promise<YougileLeadSyncResult> {
  const columns = readYougileColumnIds();
  const targetColumnId = columnIdForStage(params.targetStage, columns);
  let task: TaskReadResponse;
  try {
    task = await requestJson<TaskReadResponse>("GET", `/tasks/${params.taskId}`);
  } catch (error) {
    return { kind: "upstream_error", detail: errorMessage(error) };
  }

  const currentStage = resolveYougileFunnelStage(task.columnId, columns);
  if (currentStage === "reject") {
    return { kind: "skipped", reason: "reject_locked" };
  }
  if (!canAutoPromoteYougileStage(currentStage, params.targetStage)) {
    await updateTaskFields({
      taskId: params.taskId,
      title: params.title,
      description: params.description,
    });
    return { kind: "skipped", reason: "already_at_or_past" };
  }

  return updateTaskFields({
    taskId: params.taskId,
    columnId: targetColumnId,
    title: params.title,
    description: params.description,
  });
}

async function createTask(params: {
  columnId: string;
  title: string;
  description: string;
}): Promise<YougileLeadSyncResult> {
  const assigned = readYougileAssigneeIds();
  const body: Record<string, unknown> = {
    title: params.title,
    columnId: params.columnId,
    description: params.description,
  };
  if (assigned.length > 0) {
    body.assigned = assigned;
  }
  try {
    const response = await requestJson<CreateTaskResponse>("POST", "/tasks", body);
    const taskId = response.id?.trim();
    if (!taskId) {
      return { kind: "upstream_error", detail: "missing_task_id" };
    }
    return { kind: "created", taskId };
  } catch (error) {
    return { kind: "upstream_error", detail: errorMessage(error) };
  }
}

async function updateTaskFields(params: {
  taskId: string;
  columnId?: string;
  title?: string;
  description?: string;
}): Promise<YougileLeadSyncResult> {
  const body: Record<string, unknown> = {};
  if (params.columnId) body.columnId = params.columnId;
  if (params.title) body.title = params.title;
  if (params.description) body.description = params.description;
  try {
    await requestJson<unknown>("PUT", `/tasks/${params.taskId}`, body);
    return { kind: "updated", taskId: params.taskId };
  } catch (error) {
    return { kind: "upstream_error", detail: errorMessage(error) };
  }
}

async function requestJson<T>(
  method: "GET" | "POST" | "PUT",
  path: string,
  body?: Record<string, unknown>,
): Promise<T> {
  const apiKey = readYougileApiKey();
  const upstream = await fetch(`${YOUGILE_API_BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(YOUGILE_REQUEST_TIMEOUT_MS),
  });
  const rawBody = await upstream.text().catch(() => "");
  if (!upstream.ok) {
    throw new Error(`HTTP ${upstream.status}: ${rawBody.slice(0, 240)}`);
  }
  if (!rawBody.trim()) {
    return {} as T;
  }
  try {
    return JSON.parse(rawBody) as T;
  } catch {
    return {} as T;
  }
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

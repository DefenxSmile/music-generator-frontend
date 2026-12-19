export type YougileFunnelStage =
  "idea" | "signup" | "new" | "generation" | "active" | "payment" | "client" | "reject" | "unknown";

/** Product events may jump forward. Never auto-move to Отказ. Клиент — когда появится оплата в Java. */
export type YougileAutoPromoteStage =
  "idea" | "signup" | "new" | "generation" | "active" | "payment";

const STAGE_RANK: Readonly<Record<YougileFunnelStage, number>> = {
  idea: 1,
  signup: 2,
  new: 3,
  generation: 4,
  active: 5,
  payment: 6,
  client: 7,
  reject: 90,
  unknown: 0,
};

export type YougileColumnIds = {
  readonly idea: string;
  readonly signup: string;
  readonly new: string;
  readonly generation: string;
  readonly active: string;
  readonly payment: string;
  readonly client: string;
  readonly reject: string;
};

const AUTO_STAGES: ReadonlyArray<YougileAutoPromoteStage> = [
  "idea",
  "signup",
  "new",
  "generation",
  "active",
  "payment",
];

export function isYougileAutoPromoteStage(value: string): value is YougileAutoPromoteStage {
  return AUTO_STAGES.includes(value as YougileAutoPromoteStage);
}

export function resolveYougileFunnelStage(
  columnId: string | null | undefined,
  columns: YougileColumnIds,
): YougileFunnelStage {
  const id = columnId?.trim() ?? "";
  if (!id) return "unknown";
  if (id === columns.idea) return "idea";
  if (id === columns.signup) return "signup";
  if (id === columns.new) return "new";
  if (id === columns.generation) return "generation";
  if (id === columns.active) return "active";
  if (id === columns.payment) return "payment";
  if (id === columns.client) return "client";
  if (id === columns.reject) return "reject";
  return "unknown";
}

/**
 * Automated CRM move: never backwards; Отказ only → Клиент; Клиент is terminal.
 */
export function canAutoPromoteYougileStage(
  current: YougileFunnelStage,
  target: YougileAutoPromoteStage,
): boolean {
  if (current === target) return false;
  if (current === "reject") return false;
  if (current === "client") return false;
  return STAGE_RANK[target] > STAGE_RANK[current];
}

export function getYougileFunnelStageRank(stage: YougileFunnelStage): number {
  return STAGE_RANK[stage];
}

export function columnIdForStage(
  stage: YougileAutoPromoteStage,
  columns: YougileColumnIds,
): string {
  return columns[stage];
}

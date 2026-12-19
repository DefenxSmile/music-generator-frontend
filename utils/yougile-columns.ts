import type { YougileColumnIds } from "@/utils/yougile-funnel-stage";

/** Music-generator CRM → board «Воронка». Env overrides when a stand uses another board. */
export const YOUGILE_BOARD_ID = "831fcc4c-5c9e-4a0f-9cd4-5542cb143108";

const DEFAULT_COLUMN_IDS: YougileColumnIds = {
  idea: "714b40f5-bff6-49e6-a059-be779f6117e7",
  signup: "4791cd51-875f-4903-b2fe-9ecf2e2ece22",
  new: "1312ebc2-6a1b-4348-a55b-4d3e1b0e9b3b",
  generation: "9cbb0242-ea75-438d-8816-21635c3343bf",
  active: "51af83b0-8dc6-45ea-8b40-eab53ad82b92",
  payment: "89ca704c-8870-4118-b3bd-b8441f3f0267",
  client: "afe69ccc-90a4-40e5-80e5-a014ce97e0ff",
  reject: "a1383e2b-2749-4fbb-bbbb-3874a1987cef",
};

function envColumn(name: string, fallback: string): string {
  const value = process.env[name]?.trim();
  return value || fallback;
}

export function readYougileColumnIds(): YougileColumnIds {
  return {
    idea: envColumn("YOUGILE_COLUMN_ID_IDEA", DEFAULT_COLUMN_IDS.idea),
    signup: envColumn("YOUGILE_COLUMN_ID_SIGNUP", DEFAULT_COLUMN_IDS.signup),
    new: envColumn("YOUGILE_COLUMN_ID_NEW", DEFAULT_COLUMN_IDS.new),
    generation: envColumn("YOUGILE_COLUMN_ID_GENERATION", DEFAULT_COLUMN_IDS.generation),
    active: envColumn("YOUGILE_COLUMN_ID_ACTIVE", DEFAULT_COLUMN_IDS.active),
    payment: envColumn("YOUGILE_COLUMN_ID_PAYMENT", DEFAULT_COLUMN_IDS.payment),
    client: envColumn("YOUGILE_COLUMN_ID_CLIENT", DEFAULT_COLUMN_IDS.client),
    reject: envColumn("YOUGILE_COLUMN_ID_REJECT", DEFAULT_COLUMN_IDS.reject),
  };
}

export function readYougileApiKey(): string {
  return process.env.YOUGILE_API_KEY?.trim() ?? "";
}

export function readYougileAssigneeIds(): string[] {
  const raw = process.env.YOUGILE_ASSIGNEE_ID?.trim() ?? "6010d30e-0c6a-4222-b1e4-951eec19f4ed";
  return raw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

export function yougileCrmConfigured(): boolean {
  const columns = readYougileColumnIds();
  return Boolean(readYougileApiKey() && columns.idea && columns.signup);
}

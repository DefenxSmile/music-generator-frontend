import { NextResponse } from "next/server";
import { sendTelegramLead } from "@/requests/telegram-lead";
import { promoteYougileDeal } from "@/requests/yougile-crm";
import { parseYougileLeadPayload } from "@/utils/yougile-lead-payload";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Browser → this host → YouGile. Not Java. GitHub Pages export strips `app/api`.
 * Always 200: CRM must not block idea, login, or generation.
 */
export async function POST(request: Request) {
  try {
    const json: unknown = await request.json();
    const payload = parseYougileLeadPayload(json);
    if (!payload) {
      return NextResponse.json({ taskId: null, skipped: "invalid" });
    }
    const result = await promoteYougileDeal(payload);
    const taskId =
      result.kind === "created" || result.kind === "updated" ? result.taskId : payload.taskId;
    if (payload.stage === "new") {
      await sendTelegramLead({ ...payload, taskId });
    }
    if (result.kind === "created" || result.kind === "updated") {
      return NextResponse.json({ taskId: result.taskId });
    }
    return NextResponse.json({
      taskId: payload.taskId,
      skipped: result.kind === "skipped" ? result.reason : "upstream",
    });
  } catch {
    return NextResponse.json({ taskId: null, skipped: "error" });
  }
}

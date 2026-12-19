import { NextResponse } from "next/server";
import { sendTelegramHtml } from "@/requests/telegram-lead";
import { buildTelegramSupportMessage, parseTelegramSupportBody } from "@/utils/telegram-support-format";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Browser → this host → Telegram ops chat. Java still gets `POST /api/v1/support/contact`.
 * Always 200 so the form can succeed when Java has no Telegram env.
 */
export async function POST(request: Request) {
  try {
    const json: unknown = await request.json();
    const parsed = parseTelegramSupportBody(json);
    if (parsed === "honeypot") {
      return NextResponse.json({ ok: true, skipped: true });
    }
    if (!parsed) {
      return NextResponse.json({ ok: false, skipped: "invalid" });
    }
    const sent = await sendTelegramHtml(buildTelegramSupportMessage(parsed));
    return NextResponse.json({ ok: sent });
  } catch {
    return NextResponse.json({ ok: false, skipped: "error" });
  }
}

import type { YougileLeadPayload } from "@/types/yougile-lead";
import {
  buildTelegramLeadMessage,
  readTelegramBotToken,
  readTelegramLeadsChatId,
  telegramLeadsConfigured,
} from "@/utils/telegram-lead-format";

const TELEGRAM_TIMEOUT_MS = 5_000;

export async function sendTelegramHtml(text: string): Promise<boolean> {
  if (!telegramLeadsConfigured()) return false;
  const token = readTelegramBotToken();
  const chatId = readTelegramLeadsChatId();
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(TELEGRAM_TIMEOUT_MS),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/** Qualification → the same ops chat as support. */
export async function sendTelegramLead(payload: YougileLeadPayload): Promise<boolean> {
  return sendTelegramHtml(buildTelegramLeadMessage(payload));
}

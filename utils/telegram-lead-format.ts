import type { YougileLeadPayload } from "@/types/yougile-lead";
import {
  CONTENT_PLACE_OPTIONS,
  GIFT_OCCASION_OPTIONS,
  SONG_JOB_OPTIONS,
} from "@/utils/qualification";

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function optionLabel<T extends string>(
  options: ReadonlyArray<{ value: T; label: string }>,
  value: T | null,
): string | null {
  if (!value) return null;
  return options.find((option) => option.value === value)?.label ?? value;
}

function line(label: string, value: string | null | undefined): string | null {
  const text = value?.trim();
  if (!text) return null;
  return `<b>${escapeHtml(label)}:</b> ${escapeHtml(text)}`;
}

/** HTML for Telegram `parse_mode: HTML`. Qualification → «Новый». */
export function buildTelegramLeadMessage(payload: YougileLeadPayload): string {
  const questions = payload.skipped ? "пропустил" : "ответил";
  const lines = [
    "<b>Новая заявка</b>",
    line("Почта", payload.email),
    line("Зачем", optionLabel(SONG_JOB_OPTIONS, payload.songJob)),
    line("Повод", optionLabel(GIFT_OCCASION_OPTIONS, payload.giftOccasion)),
    line("Куда", optionLabel(CONTENT_PLACE_OPTIONS, payload.contentPlace)),
    line("Идея", payload.idea),
    line("Вопросы", questions),
    line("YouGile", payload.taskId),
  ].filter(Boolean) as string[];

  const text = lines.join("\n");
  return text.length > 4090 ? `${text.slice(0, 4080)}\n…` : text;
}

/** Telegram copies often look like `# 300 051 630`. Groups need a leading minus. */
export function normalizeTelegramChatId(raw: string): string {
  const hadHash = raw.includes("#");
  const cleaned = raw.replace(/\u00a0/g, " ").replace(/[^\d-]/g, "");
  if (!cleaned) return "";
  if (cleaned.startsWith("-")) return cleaned;
  if (hadHash && /^\d+$/.test(cleaned)) return `-${cleaned}`;
  return cleaned;
}

export function readTelegramLeadsChatId(): string {
  const raw =
    process.env.TELEGRAM_LEADS_CHAT_ID?.trim() ||
    process.env.TELEGRAM_SUPPORT_CHAT_ID?.trim() ||
    "";
  return normalizeTelegramChatId(raw);
}

export function readTelegramBotToken(): string {
  return process.env.TELEGRAM_BOT_TOKEN?.trim() ?? "";
}

export function telegramLeadsConfigured(): boolean {
  return Boolean(readTelegramBotToken() && readTelegramLeadsChatId());
}

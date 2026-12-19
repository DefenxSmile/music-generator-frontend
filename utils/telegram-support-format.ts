export type TelegramSupportFields = {
  email: string;
  message: string;
  name?: string | null;
  source: string;
  pageUrl?: string | null;
};

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function line(label: string, value: string | null | undefined): string | null {
  const text = value?.trim();
  if (!text) return null;
  return `<b>${escapeHtml(label)}:</b> ${escapeHtml(text)}`;
}

/** HTML for Telegram `parse_mode: HTML`. Same channel as qualification leads. */
export function buildTelegramSupportMessage(fields: TelegramSupportFields): string {
  const lines = [
    "<b>Поддержка</b>",
    line("Откуда", fields.source),
    line("Почта", fields.email),
    line("Имя", fields.name),
    line("Страница", fields.pageUrl),
    "",
    "<b>Сообщение</b>",
    `<pre>${escapeHtml(fields.message.trim())}</pre>`,
  ].filter((item) => item !== null) as string[];

  const text = lines.join("\n");
  return text.length > 4090 ? `${text.slice(0, 4080)}\n…` : text;
}

export function parseTelegramSupportBody(value: unknown): TelegramSupportFields | "honeypot" | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (typeof record.company === "string" && record.company.trim()) return "honeypot";
  const email = typeof record.email === "string" ? record.email.trim() : "";
  const message = typeof record.message === "string" ? record.message.trim() : "";
  if (!email || !message) return null;
  const source = record.source === "landing" ? "landing" : "app";
  return {
    email,
    message,
    name: typeof record.name === "string" ? record.name : null,
    source,
    pageUrl: typeof record.pageUrl === "string" ? record.pageUrl : null,
  };
}

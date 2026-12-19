import { javaApiConfigured, javaApiUrl } from "@/utils/java-api";

export type SupportContactSource = "app" | "landing";

export type SupportContactPayload = {
  email: string;
  message: string;
  name?: string;
  source: SupportContactSource;
  pageUrl?: string;
  /** Honeypot — leave empty */
  company?: string;
};

export type SupportContactResult =
  { ok: true; skipped?: boolean } | { ok: false; status: number; message: string };

async function postSupportTelegram(payload: SupportContactPayload): Promise<boolean> {
  try {
    const response = await fetch("/api/crm/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({
        email: payload.email,
        message: payload.message,
        name: payload.name,
        source: payload.source,
        pageUrl: payload.pageUrl,
        company: payload.company ?? "",
      }),
    });
    if (!response.ok) return false;
    const body = (await response.json()) as { ok?: boolean };
    return body.ok === true;
  } catch {
    return false;
  }
}

/**
 * Telegram ops chat via Next, Java `POST /api/v1/support/contact` when the API is up.
 * The form succeeds if either channel accepts the ticket.
 */
export async function submitSupportContact(
  payload: SupportContactPayload,
): Promise<SupportContactResult> {
  const telegramOk = await postSupportTelegram(payload);

  if (!javaApiConfigured()) {
    return telegramOk
      ? { ok: true }
      : { ok: false, status: 0, message: "Не задан адрес API (JAVA_API_BASE_URL)." };
  }

  try {
    const res = await fetch(javaApiUrl("/api/v1/support/contact"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({
        email: payload.email,
        message: payload.message,
        name: payload.name,
        source: payload.source,
        pageUrl: payload.pageUrl,
        company: payload.company ?? "",
      }),
    });

    let body: unknown = null;
    try {
      body = await res.json();
    } catch {
      body = null;
    }

    if (
      res.ok &&
      body &&
      typeof body === "object" &&
      "ok" in body &&
      (body as { ok: boolean }).ok
    ) {
      const skipped = "skipped" in body && Boolean((body as { skipped?: boolean }).skipped);
      return skipped ? { ok: true, skipped: true } : { ok: true };
    }

    if (telegramOk) return { ok: true };

    let message = `Что-то пошло не так (${res.status}). Попробуйте позже.`;
    if (body && typeof body === "object" && "message" in body) {
      const raw = (body as { message: unknown }).message;
      if (typeof raw === "string" && raw) message = raw;
    }
    return { ok: false, status: res.status, message };
  } catch {
    if (telegramOk) return { ok: true };
    return { ok: false, status: 0, message: "Ошибка сети. Попробуйте ещё раз." };
  }
}

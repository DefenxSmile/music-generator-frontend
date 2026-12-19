import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/crm/yougile/route";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("POST /api/crm/yougile", () => {
  beforeEach(() => {
    vi.stubEnv("YOUGILE_API_KEY", "test-key");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("stays 200 on invalid bodies", async () => {
    const response = await POST(
      new Request("http://localhost/api/crm/yougile", {
        method: "POST",
        body: JSON.stringify({ stage: "reject" }),
      }),
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ taskId: null, skipped: "invalid" });
  });

  it("returns the created task id", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ id: "task-8" })));
    const response = await POST(
      new Request("http://localhost/api/crm/yougile", {
        method: "POST",
        body: JSON.stringify({ stage: "idea", idea: "маме" }),
      }),
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ taskId: "task-8" });
  });

  it("pings Telegram after qualification and not on idea", async () => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "bot-token");
    vi.stubEnv("TELEGRAM_LEADS_CHAT_ID", "-100123");
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (String(url).includes("api.telegram.org")) return jsonResponse({ ok: true });
      return jsonResponse({ id: "task-9" });
    });
    vi.stubGlobal("fetch", fetchMock);

    await POST(
      new Request("http://localhost/api/crm/yougile", {
        method: "POST",
        body: JSON.stringify({ stage: "idea", idea: "маме" }),
      }),
    );
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes("api.telegram.org"))).toBe(
      false,
    );

    await POST(
      new Request("http://localhost/api/crm/yougile", {
        method: "POST",
        body: JSON.stringify({
          stage: "new",
          idea: "маме",
          email: "a@b.c",
          songJob: "gift",
          giftOccasion: "birthday",
        }),
      }),
    );
    const telegram = fetchMock.mock.calls.find(([url]) => String(url).includes("api.telegram.org"));
    expect(telegram).toBeTruthy();
    const init = telegram?.[1] as RequestInit;
    const body = JSON.parse(String(init.body)) as { chat_id: string; text: string };
    expect(body.chat_id).toBe("-100123");
    expect(body.text).toContain("Новая заявка");
    expect(body.text).toContain("В подарок");
  });
});

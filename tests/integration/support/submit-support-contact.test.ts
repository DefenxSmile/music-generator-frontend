import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { submitSupportContact } from "@/requests/support";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("submitSupportContact", () => {
  beforeEach(() => {
    vi.stubEnv("JAVA_API_BASE_URL", "https://api.example.test");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("rejects when JAVA_API_BASE_URL is missing and Telegram also fails", async () => {
    vi.stubEnv("JAVA_API_BASE_URL", "");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    await expect(
      submitSupportContact({ email: "a@b.c", message: "hi", source: "app" }),
    ).resolves.toMatchObject({ ok: false, status: 0 });
  });

  it("POSTs to Next Telegram and Java", async () => {
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (String(url).includes("/api/crm/support")) return jsonResponse({ ok: true });
      return jsonResponse({ ok: true });
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      submitSupportContact({
        email: "user@example.com",
        message: "Нужна помощь",
        source: "app",
        pageUrl: "/create",
      }),
    ).resolves.toEqual({ ok: true });

    const urls = fetchMock.mock.calls.map(([url]) => String(url));
    expect(urls).toContain("/api/crm/support");
    expect(urls).toContain("https://api.example.test/api/v1/support/contact");
  });

  it("succeeds on Java 503 when Telegram accepted the ticket", async () => {
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (String(url).includes("/api/crm/support")) return jsonResponse({ ok: true });
      return jsonResponse(
        { errorCode: "SUPPORT_NOT_CONFIGURED", message: "Канал поддержки не настроен." },
        503,
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      submitSupportContact({ email: "user@example.com", message: "hi", source: "landing" }),
    ).resolves.toEqual({ ok: true });
  });

  it("maps Java error when Telegram also fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse(
          {
            errorCode: "SUPPORT_NOT_CONFIGURED",
            message: "Канал поддержки не настроен.",
          },
          503,
        ),
      ),
    );

    await expect(
      submitSupportContact({ email: "user@example.com", message: "hi", source: "landing" }),
    ).resolves.toEqual({
      ok: false,
      status: 503,
      message: "Канал поддержки не настроен.",
    });
  });
});

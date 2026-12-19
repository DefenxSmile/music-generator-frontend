import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { promoteYougileDeal } from "@/requests/yougile-crm";
import { readYougileColumnIds } from "@/utils/yougile-columns";
import type { YougileLeadPayload } from "@/types/yougile-lead";

const columns = readYougileColumnIds();

function payload(partial: Partial<YougileLeadPayload> = {}): YougileLeadPayload {
  return {
    stage: "idea",
    taskId: null,
    idea: "песня маме",
    email: null,
    javaUserId: null,
    songJob: null,
    giftOccasion: null,
    contentPlace: null,
    attribution: {},
    skipped: false,
    ...partial,
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("promoteYougileDeal", () => {
  beforeEach(() => {
    vi.stubEnv("YOUGILE_API_KEY", "test-key");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("no-ops without an API key", async () => {
    vi.stubEnv("YOUGILE_API_KEY", "");
    await expect(promoteYougileDeal(payload())).resolves.toEqual({
      kind: "skipped",
      reason: "not_configured",
    });
  });

  it("creates a deal in the target column when no task id is stored", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ id: "task-new" }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(promoteYougileDeal(payload({ stage: "idea" }))).resolves.toEqual({
      kind: "created",
      taskId: "task-new",
    });

    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://yougile.com/api-v2/tasks");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toMatchObject({
      columnId: columns.idea,
      title: "песня маме",
    });
  });

  it("moves the deal forward and never backwards", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ id: "task-1", columnId: columns.idea }))
      .mockResolvedValueOnce(jsonResponse({}))
      .mockResolvedValueOnce(jsonResponse({ id: "task-1", columnId: columns.generation }))
      .mockResolvedValueOnce(jsonResponse({}));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      promoteYougileDeal(payload({ stage: "signup", taskId: "task-1", javaUserId: "u-1" })),
    ).resolves.toEqual({ kind: "updated", taskId: "task-1" });

    const move = JSON.parse(String((fetchMock.mock.calls[1] as [string, RequestInit])[1].body));
    expect(move.columnId).toBe(columns.signup);

    await expect(
      promoteYougileDeal(payload({ stage: "signup", taskId: "task-1" })),
    ).resolves.toEqual({ kind: "skipped", reason: "already_at_or_past" });
    const enrich = JSON.parse(String((fetchMock.mock.calls[3] as [string, RequestInit])[1].body));
    expect(enrich.columnId).toBeUndefined();
  });

  it("does not auto-leave Отказ", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ id: "task-1", columnId: columns.reject }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      promoteYougileDeal(payload({ stage: "active", taskId: "task-1" })),
    ).resolves.toEqual({ kind: "skipped", reason: "reject_locked" });
    expect(fetchMock).toHaveBeenCalledOnce();
  });
});

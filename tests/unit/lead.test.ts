import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { attachYougileTask, readLead, rememberLead } from "@/utils/lead";
import { prefixedKey } from "@/utils/storage-prefix";

const KEY = prefixedKey("lead");

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ taskId: null, skipped: "not_configured" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    ),
  );
});

afterEach(() => {
  window.localStorage.clear();
  vi.unstubAllGlobals();
});

describe("rememberLead", () => {
  it("does not move the snapshot backwards", () => {
    rememberLead("generation", { idea: "куплет" });
    rememberLead("auth", { idea: "другое" });
    const snapshot = readLead();
    expect(snapshot?.step).toBe("generation");
    expect(snapshot?.idea).toBe("другое");
  });

  it("keeps java_user_id and yougile task id once known", () => {
    rememberLead("idea", { idea: "маме" });
    rememberLead("signup", { javaUserId: "u-1", email: "a@b.c" });
    attachYougileTask("task-9", "signup");
    rememberLead("qualified", { skipped: false });
    const snapshot = readLead();
    expect(snapshot?.qualificationSkipped).toBe(false);
    expect(snapshot?.javaUserId).toBe("u-1");
    expect(snapshot?.email).toBe("a@b.c");
    expect(snapshot?.yougileTaskId).toBe("task-9");
    expect(snapshot?.yougileStage).toBe("signup");
    expect(snapshot?.step).toBe("qualified");
  });

  it("reads an old snapshot without yougile fields", () => {
    window.localStorage.setItem(
      KEY,
      JSON.stringify({
        savedAt: "2026-01-01T00:00:00.000Z",
        step: "idea",
        idea: "старое",
        songJob: null,
        giftOccasion: null,
        contentPlace: null,
        javaUserId: null,
        attribution: {},
      }),
    );
    expect(readLead()?.yougileTaskId).toBeNull();
    expect(readLead()?.email).toBeNull();
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import type { LeadSnapshot } from "@/types/lead";
import { attachYougileTask, readLead, rememberLead } from "@/utils/lead";
import { promoteYougileLead } from "@/utils/yougile-lead-sync";

function snapshot(partial: Partial<LeadSnapshot> = {}): LeadSnapshot {
  return {
    savedAt: "2026-12-19T00:00:00.000Z",
    step: "idea",
    idea: "маме",
    songJob: null,
    giftOccasion: null,
    contentPlace: null,
    javaUserId: null,
    email: null,
    attribution: {},
    yougileTaskId: "task-1",
    yougileStage: "signup",
    qualificationSkipped: null,
    ...partial,
  };
}

afterEach(() => {
  window.localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("promoteYougileLead", () => {
  it("does not call the route when the stored stage is already past the target", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await promoteYougileLead("signup", snapshot({ yougileStage: "generation" }));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("stores the task id after a successful create", async () => {
    rememberLead("idea", { idea: "маме" });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ taskId: "task-22" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );
    await promoteYougileLead("idea", {
      ...snapshot({ yougileTaskId: null, yougileStage: null }),
      idea: "маме",
    });
    expect(readLead()?.yougileTaskId).toBe("task-22");
    expect(readLead()?.yougileStage).toBe("idea");
  });

  it("does not stamp a skipped already-at-or-past response as the target stage", async () => {
    rememberLead("generation", { idea: "маме" });
    attachYougileTask("task-1", "generation");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ taskId: "task-1", skipped: "already_at_or_past" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );
    await promoteYougileLead("signup", snapshot({ yougileStage: null, yougileTaskId: "task-1" }));
    expect(readLead()?.yougileStage).toBe("generation");
  });
});

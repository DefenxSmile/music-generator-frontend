import { describe, expect, it } from "vitest";
import { parseYougileLeadPayload } from "@/utils/yougile-lead-payload";

describe("parseYougileLeadPayload", () => {
  it("rejects unknown stages", () => {
    expect(parseYougileLeadPayload({ stage: "reject" })).toBeNull();
    expect(parseYougileLeadPayload({ stage: "client" })).toBeNull();
    expect(parseYougileLeadPayload({})).toBeNull();
  });

  it("keeps known fields and drops junk", () => {
    const parsed = parseYougileLeadPayload({
      stage: "generation",
      taskId: " task-1 ",
      idea: "припев",
      email: "a@b.c",
      javaUserId: "u1",
      songJob: "content",
      giftOccasion: "nope",
      contentPlace: "clip",
      attribution: { utm_campaign: "spring", extra: "x" },
      skipped: true,
    });
    expect(parsed).toMatchObject({
      stage: "generation",
      taskId: "task-1",
      idea: "припев",
      songJob: "content",
      giftOccasion: null,
      contentPlace: "clip",
      attribution: { utm_campaign: "spring" },
      skipped: true,
    });
  });
});

import { describe, expect, it } from "vitest";
import {
  canAutoPromoteYougileStage,
  resolveYougileFunnelStage,
} from "@/utils/yougile-funnel-stage";
import { readYougileColumnIds } from "@/utils/yougile-columns";

const columns = readYougileColumnIds();

describe("yougile funnel stage", () => {
  it("maps configured column ids", () => {
    expect(resolveYougileFunnelStage(columns.idea, columns)).toBe("idea");
    expect(resolveYougileFunnelStage(columns.signup, columns)).toBe("signup");
    expect(resolveYougileFunnelStage(columns.new, columns)).toBe("new");
    expect(resolveYougileFunnelStage(columns.generation, columns)).toBe("generation");
    expect(resolveYougileFunnelStage(columns.active, columns)).toBe("active");
    expect(resolveYougileFunnelStage(columns.payment, columns)).toBe("payment");
    expect(resolveYougileFunnelStage(columns.client, columns)).toBe("client");
    expect(resolveYougileFunnelStage(columns.reject, columns)).toBe("reject");
    expect(resolveYougileFunnelStage("other", columns)).toBe("unknown");
  });

  it("allows only forward auto-promotes", () => {
    expect(canAutoPromoteYougileStage("idea", "signup")).toBe(true);
    expect(canAutoPromoteYougileStage("signup", "new")).toBe(true);
    expect(canAutoPromoteYougileStage("new", "generation")).toBe(true);
    expect(canAutoPromoteYougileStage("generation", "active")).toBe(true);
    expect(canAutoPromoteYougileStage("active", "payment")).toBe(true);
    expect(canAutoPromoteYougileStage("idea", "generation")).toBe(true);
    expect(canAutoPromoteYougileStage("signup", "idea")).toBe(false);
    expect(canAutoPromoteYougileStage("active", "active")).toBe(false);
    expect(canAutoPromoteYougileStage("payment", "generation")).toBe(false);
    expect(canAutoPromoteYougileStage("reject", "active")).toBe(false);
    expect(canAutoPromoteYougileStage("client", "payment")).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { ApiError } from "@/requests/api-error";
import {
  isExpiredGenerationError,
  isExpiredGenerationStatus,
  visibleGenerations,
} from "@/utils/generation-status";

describe("expired generations", () => {
  it("are not listed", () => {
    expect(isExpiredGenerationStatus("EXPIRED")).toBe(true);
    expect(isExpiredGenerationStatus("READY")).toBe(false);
    expect(
      visibleGenerations([{ status: "READY" }, { status: "EXPIRED" }, { status: "FAILED" }]),
    ).toEqual([{ status: "READY" }, { status: "FAILED" }]);
  });

  it("treats Java 410 as gone, not a screen", () => {
    expect(isExpiredGenerationError(new ApiError("Срок хранения трека истёк", 410, "EXPIRED"))).toBe(
      true,
    );
    expect(isExpiredGenerationError(new ApiError("Задача не найдена", 404, "NOT_FOUND"))).toBe(
      false,
    );
  });
});

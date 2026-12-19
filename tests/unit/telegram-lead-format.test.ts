import { describe, expect, it } from "vitest";
import { buildTelegramLeadMessage, normalizeTelegramChatId } from "@/utils/telegram-lead-format";
import type { YougileLeadPayload } from "@/types/yougile-lead";

function payload(partial: Partial<YougileLeadPayload> = {}): YougileLeadPayload {
  return {
    stage: "new",
    taskId: "task-1",
    idea: "песня маме <3",
    email: "a@b.c",
    javaUserId: "u-1",
    songJob: "gift",
    giftOccasion: "birthday",
    contentPlace: null,
    attribution: {},
    skipped: false,
    ...partial,
  };
}

describe("buildTelegramLeadMessage", () => {
  it("writes answers in HTML and escapes the idea", () => {
    const text = buildTelegramLeadMessage(payload());
    expect(text).toContain("<b>Новая заявка</b>");
    expect(text).toContain("<b>Почта:</b> a@b.c");
    expect(text).toContain("<b>Зачем:</b> В подарок");
    expect(text).toContain("<b>Повод:</b> День рождения");
    expect(text).toContain("<b>Вопросы:</b> ответил");
    expect(text).toContain("песня маме &lt;3");
    expect(text).not.toContain("<b>Куда:</b>");
  });

  it("marks a skip", () => {
    expect(buildTelegramLeadMessage(payload({ skipped: true, songJob: null }))).toContain(
      "<b>Вопросы:</b> пропустил",
    );
  });
});

describe("normalizeTelegramChatId", () => {
  it("turns a hashed spaced copy into a group id", () => {
    expect(normalizeTelegramChatId("#\u00a0300\u00a0051\u00a0630")).toBe("-300051630");
  });

  it("keeps an already numeric group id", () => {
    expect(normalizeTelegramChatId("-1001234567890")).toBe("-1001234567890");
  });
});

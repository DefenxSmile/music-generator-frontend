import { describe, expect, it } from "vitest";
import { buildYougileDealDescription, buildYougileDealTitle } from "@/utils/yougile-deal-format";

describe("yougile deal format", () => {
  it("prefers email in the title, then the idea", () => {
    expect(buildYougileDealTitle({ email: "a@b.c", idea: "песня маме" })).toBe("a@b.c");
    expect(buildYougileDealTitle({ email: null, idea: "песня маме" })).toBe("песня маме");
    expect(buildYougileDealTitle({ email: "  ", idea: "" })).toBe("Лид");
  });

  it("writes qualification and utm into the description", () => {
    const text = buildYougileDealDescription({
      idea: "песня на день рождения",
      email: "a@b.c",
      javaUserId: "user-1",
      songJob: "gift",
      giftOccasion: "birthday",
      contentPlace: null,
      attribution: { utm_source: "yandex" },
    });
    expect(text).toContain("**Идея:** песня на день рождения");
    expect(text).toContain("**Зачем:** В подарок");
    expect(text).toContain("**Повод:** День рождения");
    expect(text).toContain("**java_user_id:** user-1");
    expect(text).toContain("**utm_source:** yandex");
    expect(text).not.toContain("**Куда:**");
  });
});

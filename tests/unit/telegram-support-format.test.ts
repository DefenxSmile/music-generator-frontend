import { describe, expect, it } from "vitest";
import {
  buildTelegramSupportMessage,
  parseTelegramSupportBody,
} from "@/utils/telegram-support-format";

describe("buildTelegramSupportMessage", () => {
  it("writes a Russian ticket and escapes HTML", () => {
    const text = buildTelegramSupportMessage({
      email: "a@b.c",
      message: "не шлёт <песню>",
      name: "Вася",
      source: "app",
      pageUrl: "/create",
    });
    expect(text).toContain("<b>Поддержка</b>");
    expect(text).toContain("<b>Почта:</b> a@b.c");
    expect(text).toContain("<b>Имя:</b> Вася");
    expect(text).toContain("не шлёт &lt;песню&gt;");
  });
});

describe("parseTelegramSupportBody", () => {
  it("rejects empty mail or message", () => {
    expect(parseTelegramSupportBody({ email: "a@b.c", message: "" })).toBeNull();
    expect(parseTelegramSupportBody({ email: "", message: "hi" })).toBeNull();
  });

  it("skips the honeypot", () => {
    expect(
      parseTelegramSupportBody({ email: "a@b.c", message: "hi", company: "Acme" }),
    ).toBe("honeypot");
  });
});

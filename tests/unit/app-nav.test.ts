import { describe, expect, it } from "vitest";
import { APP_NAV, visibleAppNav } from "@/components/shell/app-nav";

function hrefs(env?: NodeJS.ProcessEnv["NODE_ENV"]) {
  return visibleAppNav(env).flatMap((group) => group.items.map((item) => item.href));
}

describe("visibleAppNav", () => {
  it("keeps the palette lab in local menus", () => {
    expect(hrefs("development")).toContain("/lab");
    expect(APP_NAV[0]?.items.some((item) => item.href === "/lab" && item.preview)).toBe(true);
  });

  it("drops the palette lab in a production build and keeps soon pages", () => {
    expect(hrefs("production")).not.toContain("/lab");
    expect(hrefs("production")).toEqual(expect.arrayContaining(["/video", "/release", "/plans"]));
  });
});

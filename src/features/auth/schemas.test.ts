import { describe, expect, it } from "vitest";
import { isSafeRedirectPath } from "./schemas";

describe("isSafeRedirectPath", () => {
  it("accepts relative app paths", () => {
    expect(isSafeRedirectPath("/storico")).toBe(true);
    expect(isSafeRedirectPath("/analisi?partita=1")).toBe(true);
  });
  it("rejects unsafe values", () => {
    for (const value of [
      "",
      "//evil.com",
      "/\\evil.com",
      "/sito\n-esterno",
      "/sito\u0000-esterno",
      "https://evil.com",
      "javascript:alert(1)",
    ]) {
      expect(isSafeRedirectPath(value)).toBe(false);
    }
  });
});

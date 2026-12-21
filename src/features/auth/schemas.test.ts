import { describe, expect, it } from "vitest";
import { isSafeRedirectPath } from "./schemas";

describe("isSafeRedirectPath", () => {
  it("accepts relative app paths", () => {
    expect(isSafeRedirectPath("/storico")).toBe(true);
  });
  it("rejects unsafe values", () => {
    for (const value of ["", "//evil.com", "https://evil.com", "javascript:alert(1)"]) {
      expect(isSafeRedirectPath(value)).toBe(false);
    }
  });
});

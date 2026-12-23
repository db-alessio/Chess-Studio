import { describe, expect, it } from "vitest";
import { getSafeRedirectPath, isSafeRedirectPath } from "./schemas";
import { newPasswordSchema, resetPasswordEmailSchema } from "./schemas";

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

describe("password recovery schemas", () => {
  it("validates reset email", () => {
    expect(resetPasswordEmailSchema.safeParse({ email: "nome@example.com" }).success).toBe(true);
    expect(resetPasswordEmailSchema.safeParse({ email: "non-valida" }).success).toBe(false);
  });

  it("requires at least eight characters and matching confirmation", () => {
    expect(newPasswordSchema.safeParse({
      password: "abcdefgh",
      confirmation: "abcdefgh",
    }).success).toBe(true);
    expect(newPasswordSchema.safeParse({
      password: "short",
      confirmation: "short",
    }).success).toBe(false);
    expect(newPasswordSchema.safeParse({
      password: "abcdefgh",
      confirmation: "ABCDEFGH",
    }).success).toBe(false);
  });

  it("accepts the recovery destination as a safe redirect", () => {
    expect(isSafeRedirectPath("/nuova-password")).toBe(true);
    expect(getSafeRedirectPath("/nuova-password")).toBe("/nuova-password");
    expect(getSafeRedirectPath("//evil.example", "/")).toBe("/");
  });
});

import { afterEach, describe, expect, it } from "vitest";
import { getSupabaseConfig, isSupabaseConfigured } from "./config";

const urlKey = "NEXT_PUBLIC_SUPABASE_URL";
const publishableKey = "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY";

afterEach(() => {
  delete process.env[urlKey];
  delete process.env[publishableKey];
});

describe("Supabase config", () => {
  it("is false when variables are absent", () => {
    expect(isSupabaseConfigured()).toBe(false);
  });

  it("is false for empty values", () => {
    process.env[urlKey] = "";
    process.env[publishableKey] = " ";
    expect(isSupabaseConfigured()).toBe(false);
  });

  it("is true with valid values", () => {
    process.env[urlKey] = "https://example.supabase.co";
    process.env[publishableKey] = "publishable-test-key";
    expect(getSupabaseConfig()).not.toBeNull();
    expect(isSupabaseConfigured()).toBe(true);
  });
});

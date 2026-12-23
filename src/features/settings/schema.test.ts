import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, parseSettings } from "./schema";

describe("settings schema", () => {
  it("uses defaults for corrupted settings", () => {
    expect(parseSettings("{non-json")).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings({ theme: "purple", botLevel: 99 })).toEqual(DEFAULT_SETTINGS);
  });

  it("fills missing fields with defaults", () => {
    expect(parseSettings({ theme: "light" })).toEqual({
      ...DEFAULT_SETTINGS,
      theme: "light",
    });
  });

  it("accepts valid settings", () => {
    expect(parseSettings({
      theme: "system",
      boardSet: "blue",
      coordinates: false,
      animations: false,
      botLevel: 5,
      instructorElo: 1800,
      guardLevel: "mistake",
    })).toEqual({
      theme: "system",
      boardSet: "blue",
      coordinates: false,
      animations: false,
      botLevel: 5,
      engineElo: 2200,
      instructorElo: 1800,
      guardLevel: "mistake",
    });
  });
});

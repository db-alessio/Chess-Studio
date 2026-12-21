import { describe, expect, it } from "vitest";
import { toggleSquareMark } from "./board-marks";

describe("toggleSquareMark", () => {
  it("adds a square", () => {
    expect([...toggleSquareMark(new Set(), "d4")]).toEqual(["d4"]);
  });

  it("removes it on the second toggle", () => {
    const once = toggleSquareMark(new Set(), "d4");
    expect([...toggleSquareMark(once, "d4")]).toEqual([]);
  });

  it("does not mutate the received set", () => {
    const original = new Set(["d4"]);
    const result = toggleSquareMark(original, "e4");
    expect([...original]).toEqual(["d4"]);
    expect([...result].sort()).toEqual(["d4", "e4"]);
  });

  it("toggles multiple squares independently", () => {
    let marks = toggleSquareMark(new Set(), "d4");
    marks = toggleSquareMark(marks, "e5");
    marks = toggleSquareMark(marks, "d4");
    expect([...marks]).toEqual(["e5"]);
  });
});

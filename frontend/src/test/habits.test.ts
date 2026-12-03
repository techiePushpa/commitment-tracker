import { describe, expect, it } from "vitest";
import { encouragement, percent, upsertRecord } from "@/lib/habits";

const c = (name: string, done: boolean) => ({ id: name, name, done });

describe("habits", () => {
  it("scores the share of commitments kept", () => {
    expect(percent(3, 4)).toBe(75);
    expect(percent(0, 0)).toBe(0);
  });
  it("submitting the same day twice replaces that day's record", () => {
    const h = upsertRecord([{ date: "2026-11-29", completed: 1, total: 4 }, { date: "2026-11-30", completed: 1, total: 4 }], { date: "2026-11-30", completed: 4, total: 4 });
    expect(h).toEqual([{ date: "2026-11-29", completed: 1, total: 4 }, { date: "2026-11-30", completed: 4, total: 4 }]);
  });
  it("reminds about missed habits", () => {
    expect(encouragement([c("Drink 2L Water", true), c("1 Hour Exercise", false)]).missed).toEqual(["1 Hour Exercise"]);
  });
});

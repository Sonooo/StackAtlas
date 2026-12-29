import { test, expect } from "vitest";
import { assess } from "../packages/release/pilots.ts";
const candidate = "a".repeat(64);
function fixture() {
  return {
    candidate,
    discovery: Array.from({ length: 10 }, (_, i) => ({
      id: "p10" + i,
      level: i ? ("beginner" as const) : ("experienced" as const),
      seconds: i ? 1200 : null,
      search: i ? 120 : null,
      navigation: 120,
    })),
    manual: Array.from({ length: 5 }, (_, i) => ({
      id: "p20" + i,
      seconds: 14400,
      gaps: 0,
      parity: i !== 0,
      suite: true,
    })),
  };
}
test("counts boundary times, retains failures and blocks any undocumented step", () => {
  const f = fixture();
  expect(assess(f, candidate)).toEqual({
    discovery: 9,
    setup: 9,
    manual: 4,
    gaps: 0,
    thresholdsMet: true,
  });
  f.manual[0]!.gaps = 1;
  expect(assess(f, candidate).thresholdsMet).toBe(false);
  f.discovery[1]!.navigation = 121;
  expect(assess(f, candidate).discovery).toBe(8);
});
test("rejects stale evidence, shared participants, invalid timings and missing outcomes", () => {
  const f = fixture();
  expect(() => assess(f, "b".repeat(64))).toThrow(/mismatch/);
  f.manual[0]!.id = "p100";
  expect(() => assess(f, candidate)).toThrow(/distinct/);
  f.manual[0]!.id = "p200";
  f.discovery[0]!.search = -1;
  expect(() => assess(f, candidate)).toThrow(/timing/);
  f.discovery.pop();
  expect(() => assess(f, candidate)).toThrow(/ten/);
});

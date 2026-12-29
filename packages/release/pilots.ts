import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
type Participant = { id: string; seconds: number | null };
type RecordSet = {
  candidate: string;
  discovery: (Participant & {
    level: "beginner" | "experienced";
    search: number | null;
    navigation: number | null;
  })[];
  manual: (Participant & { parity: boolean; suite: boolean; gaps: number })[];
};
const timed = (seconds: number | null, max: number) =>
  seconds !== null && Number.isFinite(seconds) && seconds > 0 && seconds <= max;
export function assess(data: RecordSet, candidate: string) {
  assert(
    /^[0-9a-f]{64}$/.test(candidate) && data.candidate === candidate,
    "Candidate inventory mismatch",
  );
  assert(
    data.discovery.length === 10 && data.manual.length === 5,
    "Require ten discovery and five manual participants",
  );
  const ids = [...data.discovery, ...data.manual].map((row) => row.id);
  assert(
    ids.every((id) => /^p[0-9]{3}$/.test(id)) && new Set(ids).size === 15,
    "Require distinct anonymous IDs",
  );
  const levels = new Set(data.discovery.map((p) => p.level));
  assert(
    levels.has("beginner") && levels.has("experienced"),
    "Include both experience levels",
  );
  for (const p of data.discovery)
    for (const value of [p.search, p.navigation, p.seconds])
      assert(value === null || timed(value, Infinity), "Invalid timing");
  for (const p of data.manual) {
    assert(
      (p.seconds === null || timed(p.seconds, Infinity)) &&
        Number.isInteger(p.gaps) &&
        p.gaps >= 0 &&
        typeof p.parity === "boolean" &&
        typeof p.suite === "boolean",
      "Invalid manual result",
    );
  }
  const discovery = data.discovery.filter(
    (p) => timed(p.search, 120) && timed(p.navigation, 120),
  ).length;
  const setup = data.discovery.filter((p) => timed(p.seconds, 1200)).length;
  const manual = data.manual.filter(
    (p) => timed(p.seconds, 14400) && p.suite && p.parity,
  ).length;
  const gaps = data.manual.reduce((n, p) => n + p.gaps, 0);
  return {
    discovery,
    setup,
    manual,
    gaps,
    thresholdsMet: discovery >= 9 && setup >= 9 && manual >= 4 && gaps === 0,
  };
}
if (import.meta.main) {
  const file = process.argv[2];
  assert(file, "Supply anonymous results JSON outside the repository");
  const candidate = JSON.parse(
    readFileSync("dist/release/candidate.json", "utf8"),
  );
  const result = assess(
    JSON.parse(readFileSync(file, "utf8")),
    candidate.inventory,
  );
  console.log(result);
  if (!result.thresholdsMet) process.exitCode = 1;
}

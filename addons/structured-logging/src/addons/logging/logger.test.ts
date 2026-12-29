import { test } from "node:test";
import assert from "node:assert/strict";
import { createLogger } from "./logger.ts";

test("redacts sensitive fields and respects minimum log level", () => {
  const lines: string[] = [];
  const log = createLogger("warn", (line) => lines.push(line));
  log("info", "ignored_event");
  assert.equal(lines.length, 0);

  log("error", "auth_failed", {
    email: "user@example.test",
    password: "secret-password",
    nested: { authorization: "Bearer abc" },
  });
  assert.equal(lines.length, 1);
  const parsed = JSON.parse(lines[0]!) as {
    event: string;
    password: string;
    nested: { authorization: string };
  };
  assert.equal(parsed.event, "auth_failed");
  assert.equal(parsed.password, "[REDACTED]");
  assert.equal(parsed.nested.authorization, "[REDACTED]");
});

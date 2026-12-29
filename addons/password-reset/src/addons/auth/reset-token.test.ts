import { test } from "node:test";
import assert from "node:assert/strict";
import { issueResetToken, verifyResetToken } from "./reset-token.ts";

test("verifies fresh token once and rejects expired, used or tampered tokens", () => {
  const t0 = 1_700_000_000_000;
  const issued = issueResetToken(30, t0);
  assert.notEqual(issued.token, issued.tokenHash);
  assert.equal(
    verifyResetToken(
      issued.token,
      issued.tokenHash,
      issued.expiresAt,
      null,
      t0 + 1000,
    ),
    true,
  );
  assert.equal(
    verifyResetToken(
      "wrong",
      issued.tokenHash,
      issued.expiresAt,
      null,
      t0 + 1000,
    ),
    false,
  );
  assert.equal(
    verifyResetToken(
      issued.token,
      issued.tokenHash,
      issued.expiresAt,
      new Date(t0 + 2000),
      t0 + 3000,
    ),
    false,
  );
  assert.equal(
    verifyResetToken(
      issued.token,
      issued.tokenHash,
      issued.expiresAt,
      null,
      t0 + 31 * 60_000,
    ),
    false,
  );
});

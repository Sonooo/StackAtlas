import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export function hashResetToken(rawToken: string) {
  return createHash("sha256").update(rawToken).digest("hex");
}

export function issueResetToken(ttlMinutes = 30, now = Date.now()) {
  const token = randomBytes(32).toString("base64url");
  return {
    token,
    tokenHash: hashResetToken(token),
    expiresAt: new Date(now + ttlMinutes * 60_000),
  };
}

export function verifyResetToken(
  rawToken: string,
  expectedHash: string,
  expiresAt: Date,
  usedAt: Date | null,
  now = Date.now(),
) {
  if (usedAt !== null) return false;
  if (expiresAt.getTime() <= now) return false;
  const a = Buffer.from(hashResetToken(rawToken), "hex");
  const b = Buffer.from(expectedHash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

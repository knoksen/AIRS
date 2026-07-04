import test from "node:test";
import assert from "node:assert/strict";
import { redactSensitiveString, sanitizeForLog } from "../server/lib/logging.ts";

test("redactSensitiveString redacts jwt-like and key-like strings", () => {
  const input = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.abc.def -----BEGIN PRIVATE KEY-----abc-----END PRIVATE KEY-----";
  const output = redactSensitiveString(input);

  assert.equal(output.includes("eyJhbGci"), false);
  assert.equal(output.includes("PRIVATE KEY"), false);
  assert.equal(output.includes("[REDACTED]"), true);
});

test("sanitizeForLog redacts sensitive object keys", () => {
  const value = sanitizeForLog({
    token: "super-secret",
    safeField: "ok",
    nested: {
      privateKey: "-----BEGIN PRIVATE KEY----- abc -----END PRIVATE KEY-----",
    },
  }) as Record<string, unknown>;

  assert.equal(value.token, "[REDACTED]");
  assert.equal(value.safeField, "ok");
  assert.deepEqual(value.nested, { privateKey: "[REDACTED]" });
});

import test from "node:test";
import assert from "node:assert/strict";
import {
  validateDownloadProxyUrl,
  validateGenerateShowPayload,
  validateSharePayload,
} from "../server/lib/validation.ts";

test("validateGenerateShowPayload rejects missing topic", () => {
  const result = validateGenerateShowPayload({ mood: "Calm" });
  assert.equal(result.ok, false);
});

test("validateSharePayload accepts minimal payload", () => {
  const result = validateSharePayload({ title: "Hello" });
  assert.equal(result.ok, true);
});

test("validateDownloadProxyUrl rejects non-https urls", () => {
  const result = validateDownloadProxyUrl("http://example.com/file.mp3");
  assert.equal(result.ok, false);
});

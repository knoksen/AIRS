import test from "node:test";
import assert from "node:assert/strict";
import {
  getPositiveNumber,
  getRetentionHours,
  shouldDeleteCandidate,
} from "../server/lib/retention.ts";

test("getPositiveNumber returns fallback for invalid values", () => {
  assert.equal(getPositiveNumber(undefined, 15), 15);
  assert.equal(getPositiveNumber("0", 15), 15);
  assert.equal(getPositiveNumber("-1", 15), 15);
  assert.equal(getPositiveNumber("invalid", 15), 15);
});

test("getPositiveNumber accepts positive numeric values", () => {
  assert.equal(getPositiveNumber("30", 15), 30);
});

test("getRetentionHours returns fallback for invalid values", () => {
  assert.equal(getRetentionHours(undefined, 24), 24);
  assert.equal(getRetentionHours("0", 24), 24);
  assert.equal(getRetentionHours("invalid", 24), 24);
});

test("getRetentionHours accepts positive numeric values", () => {
  assert.equal(getRetentionHours("48", 24), 48);
});

test("shouldDeleteCandidate keeps protected and hidden entries", () => {
  const now = 10_000;
  const rules = {
    nowMs: now,
    maxAgeMs: 1_000,
    protectedNames: new Set<string>(["shares"]),
    keepHidden: true,
    logFileExtensions: new Set<string>([".log"]),
  };

  assert.equal(
    shouldDeleteCandidate({ name: "shares", isDirectory: true, mtimeMs: 0 }, rules),
    false
  );
  assert.equal(
    shouldDeleteCandidate({ name: ".cache", isDirectory: true, mtimeMs: 0 }, rules),
    false
  );
});

test("shouldDeleteCandidate removes old directories and log files", () => {
  const now = 10_000;
  const rules = {
    nowMs: now,
    maxAgeMs: 1_000,
    protectedNames: new Set<string>(),
    keepHidden: true,
    logFileExtensions: new Set<string>([".log"]),
  };

  assert.equal(
    shouldDeleteCandidate({ name: "old-show", isDirectory: true, mtimeMs: 0 }, rules),
    true
  );
  assert.equal(
    shouldDeleteCandidate({ name: "server.log", isDirectory: false, mtimeMs: 0 }, rules),
    true
  );
  assert.equal(
    shouldDeleteCandidate({ name: "notes.txt", isDirectory: false, mtimeMs: 0 }, rules),
    false
  );
});

import test from "node:test";
import assert from "node:assert/strict";
import { extractJsonBlocks } from "../server/lib/jsonExtractor.ts";

test("extractJsonBlocks parses fenced json blocks", () => {
  const input = [
    "intro",
    "```json",
    '{"title":"show","duration":15}',
    "```",
  ].join("\n");

  const blocks = extractJsonBlocks(input);
  assert.equal(blocks.length, 1);
  assert.deepEqual(blocks[0], { title: "show", duration: 15 });
});

test("extractJsonBlocks ignores malformed json", () => {
  const input = "```json\n{bad json}\n```";
  const blocks = extractJsonBlocks(input);
  assert.equal(blocks.length, 0);
});

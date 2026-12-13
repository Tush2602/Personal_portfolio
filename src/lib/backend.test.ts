/** Unit tests for shared backend helpers. Run: `npm test`. Synthetic data only. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { repoFromUrl } from "./github.ts";
import { getKv, toRecord } from "./kv.ts";

test("repoFromUrl accepts only github.com owner/repo URLs", () => {
  assert.equal(repoFromUrl("https://github.com/Tush2602/cinemate"), "Tush2602/cinemate");
  assert.equal(repoFromUrl("https://github.com/Tush2602/cinemate.git"), "Tush2602/cinemate");
  assert.equal(repoFromUrl("https://github.com/Tush2602/cinemate/tree/main/src"), "Tush2602/cinemate");
  assert.equal(repoFromUrl("https://github.com/Tush2602"), null); // profile, not a repo
  assert.equal(repoFromUrl("https://evil.example/github.com/a/b"), null);
  assert.equal(repoFromUrl("https://github.com.evil.example/a/b"), null);
  assert.equal(repoFromUrl("https://github.com/a/..%2F..%2Fusers"), null);
  assert.equal(repoFromUrl(null), null);
  assert.equal(repoFromUrl("not a url"), null);
});

test("dev memory store supports counters, hashes, lists and expiry", async () => {
  const kv = getKv();
  assert.ok(kv && !kv.durable, "expected the in-memory dev store");
  const [a, b] = await kv.exec([["INCR", "t:n"], ["INCR", "t:n"]]);
  assert.equal(b, (a as number) + 1);

  await kv.exec([["HSET", "t:h", "x", "1", "y", "two"], ["HINCRBY", "t:h", "x", 4]]);
  const [h] = await kv.exec([["HGETALL", "t:h"]]);
  assert.deepEqual(toRecord(h), { x: "5", y: "two" });

  await kv.exec([["LPUSH", "t:l", "1"], ["LPUSH", "t:l", "2"], ["LPUSH", "t:l", "3"], ["LTRIM", "t:l", 0, 1]]);
  const [l] = await kv.exec([["LRANGE", "t:l", 0, -1]]);
  assert.deepEqual(l, ["3", "2"]);

  const [first, second] = await kv.exec([["SET", "t:once", "1", "EX", 60, "NX"], ["SET", "t:once", "1", "EX", 60, "NX"]]);
  assert.equal(first, "OK");
  assert.equal(second, null);

  await kv.exec([["SET", "t:gone", "1", "EX", 0]]);
  const [gone] = await kv.exec([["GET", "t:gone"]]);
  assert.equal(gone, null);
});

const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  kanjiNumeral,
  postsPerMonth,
  syncPercent,
  triadCode,
  postNumber,
} = require("../lib/eva");

test("kanjiNumeral renders 1-99 as kanji", () => {
  assert.equal(kanjiNumeral(1), "一");
  assert.equal(kanjiNumeral(9), "九");
  assert.equal(kanjiNumeral(10), "十");
  assert.equal(kanjiNumeral(11), "十一");
  assert.equal(kanjiNumeral(20), "二十");
  assert.equal(kanjiNumeral(45), "四十五");
  assert.equal(kanjiNumeral(99), "九十九");
});

test("kanjiNumeral falls back to arabic outside 1-99", () => {
  assert.equal(kanjiNumeral(100), "100");
  assert.equal(kanjiNumeral(0), "0");
  assert.equal(kanjiNumeral(-3), "-3");
  assert.equal(kanjiNumeral(2.5), "2.5");
});

const NOW = new Date("2026-12-11T00:00:00Z");

test("postsPerMonth buckets dates into months, oldest first", () => {
  const dates = ["2026-12-01", "2026-12-05", "2026-06-02"].map((d) => new Date(d));
  const result = postsPerMonth(dates, 12, NOW);
  assert.equal(result.length, 12);
  assert.equal(result[11], 2);
  assert.equal(result[5], 1);
  assert.equal(result.reduce((a, b) => a + b, 0), 3);
});

test("postsPerMonth ignores dates outside the window and in the future", () => {
  const dates = ["2025-12-31", "2027-01-01"].map((d) => new Date(d));
  const result = postsPerMonth(dates, 12, NOW);
  assert.equal(result.reduce((a, b) => a + b, 0), 0);
});

test("postsPerMonth with no posts gives zeros", () => {
  assert.deepEqual(postsPerMonth([], 12, NOW), Array(12).fill(0));
});

test("syncPercent is share of active months to one decimal", () => {
  assert.equal(syncPercent([0, 0, 1, 0, 0, 0, 0, 0, 0, 3, 3, 3]), "33.3");
  assert.equal(syncPercent([]), "0.0");
  assert.equal(syncPercent(Array(12).fill(0)), "0.0");
});

test("triadCode is total word count mod 1000, zero padded", () => {
  assert.equal(triadCode([{ content: "<p>one two</p>" }, { content: "three" }]), "003");
});

test("postNumber is the 1-based index of a url, 0 when missing", () => {
  const posts = [{ url: "/a/" }, { url: "/b/" }];
  assert.equal(postNumber(posts, "/b/"), 2);
  assert.equal(postNumber(posts, "/zzz/"), 0);
});

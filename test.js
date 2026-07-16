'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const H = require('./game.js');

test('dailyTarget is deterministic for the same day', () => {
  const a = H.dailyTarget('2026-07-16');
  const b = H.dailyTarget('2026-07-16');
  assert.deepStrictEqual(a, b);
});

test('dailyTarget differs across days and stays in range', () => {
  const a = H.dailyTarget('2026-07-16');
  const b = H.dailyTarget('2026-07-17');
  assert.notDeepStrictEqual(a, b);
  for (const c of [a, b]) {
    for (const ch of ['r', 'g', 'b']) {
      assert.ok(c[ch] >= 0 && c[ch] <= 255, ch + ' in range');
      assert.strictEqual(c[ch], Math.floor(c[ch]), ch + ' is integer');
    }
  }
});

test('a perfect guess scores 100', () => {
  const target = H.dailyTarget('2026-07-16');
  const res = H.scoreGuess(target, target);
  assert.strictEqual(res.score, 100);
  assert.strictEqual(res.dist, 0);
});

test('the worst possible guess scores 0', () => {
  const res = H.scoreGuess({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 });
  assert.strictEqual(res.score, 0);
});

test('closer guesses score higher than farther ones', () => {
  const target = { r: 100, g: 100, b: 100 };
  const close = H.scoreGuess({ r: 105, g: 98, b: 102 }, target).score;
  const far = H.scoreGuess({ r: 200, g: 20, b: 200 }, target).score;
  assert.ok(close > far);
});

test('channelTile reflects error thresholds', () => {
  assert.strictEqual(H.channelTile(0), '🟩');
  assert.strictEqual(H.channelTile(10), '🟨');
  assert.strictEqual(H.channelTile(30), '🟧');
  assert.strictEqual(H.channelTile(120), '🟥');
});

test('emojiGrid is spoiler-free (no raw target values, no rgb string)', () => {
  const target = { r: 200, g: 40, b: 130 };
  const grid = H.emojiGrid({ r: 128, g: 128, b: 128 }, target, '2026-07-16');
  assert.ok(grid.includes('Daily Hue #'));
  assert.ok(/[🟩🟨🟧🟥] R/.test(grid));
  assert.ok(/[🟩🟨🟧🟥] G/.test(grid));
  assert.ok(/[🟩🟨🟧🟥] B/.test(grid));
  assert.ok(!grid.includes('200'), 'must not leak target red');
  assert.ok(!grid.includes('rgb('), 'must not leak an rgb color');
});

test('out-of-range guesses are clamped, not crashing', () => {
  const res = H.scoreGuess({ r: -50, g: 999, b: 128 }, { r: 0, g: 255, b: 128 });
  assert.strictEqual(res.dist, 0);
});

test('puzzleNumber increases by one each day', () => {
  const n1 = H.puzzleNumber('2026-07-16');
  const n2 = H.puzzleNumber('2026-07-17');
  assert.strictEqual(n2 - n1, 1);
});

test('index.html loads game.js and has the key controls', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  assert.ok(html.includes('src="game.js"'), 'includes game logic');
  assert.ok(html.includes('id="guessBtn"'), 'has the guess button');
  for (const id of ['id="r"', 'id="g"', 'id="b"']) {
    assert.ok(html.includes(id), 'has slider ' + id);
  }
  assert.ok(html.includes('id="targetSwatch"'), 'has the mystery swatch');
  assert.ok(html.includes('<title>Daily Hue</title>'), 'has a title');
});

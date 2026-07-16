// Daily Hue — core game logic.
// Written so it runs unchanged in the browser and under Node (for tests).
(function (root) {
  'use strict';

  // Deterministic 32-bit string hash (FNV-1a variant). Same input => same output.
  function hashString(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  // A tiny seeded PRNG (mulberry32). Returns a function producing floats in [0,1).
  function seededRandom(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Format a Date as YYYY-MM-DD in local time.
  function dateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  // The mystery color for a given day. Deterministic per calendar day.
  function dailyTarget(key) {
    const rand = seededRandom(hashString('daily-hue::' + key));
    return {
      r: Math.floor(rand() * 256),
      g: Math.floor(rand() * 256),
      b: Math.floor(rand() * 256),
    };
  }

  // Puzzle number: days since the launch epoch, 1-indexed. Purely cosmetic.
  const EPOCH_KEY = '2026-01-01';
  function puzzleNumber(key) {
    const toDays = (k) => Math.floor(Date.parse(k + 'T00:00:00Z') / 86400000);
    return toDays(key) - toDays(EPOCH_KEY) + 1;
  }

  function clampChannel(v) {
    v = Math.round(v);
    if (v < 0) return 0;
    if (v > 255) return 255;
    return v;
  }

  // Score a guess against the target. 100 = perfect, 0 = maximally wrong.
  function scoreGuess(guess, target) {
    const dr = clampChannel(guess.r) - target.r;
    const dg = clampChannel(guess.g) - target.g;
    const db = clampChannel(guess.b) - target.b;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);
    const maxDist = Math.sqrt(3 * 255 * 255);
    const score = Math.round((1 - dist / maxDist) * 100);
    return { score: score, dist: Math.round(dist) };
  }

  // Per-channel closeness tile, based on absolute error. Spoiler-free:
  // it reveals how close you are, not which direction or the true value.
  function channelTile(errAbs) {
    if (errAbs <= 4) return '🟩';
    if (errAbs <= 15) return '🟨';
    if (errAbs <= 40) return '🟧';
    return '🟥';
  }

  // A shareable, spoiler-free result grid (three channel rows).
  function emojiGrid(guess, target, key) {
    const dr = Math.abs(clampChannel(guess.r) - target.r);
    const dg = Math.abs(clampChannel(guess.g) - target.g);
    const db = Math.abs(clampChannel(guess.b) - target.b);
    const s = scoreGuess(guess, target).score;
    const lines = [
      'Daily Hue #' + puzzleNumber(key) + ' — ' + s + '/100',
      channelTile(dr) + ' R',
      channelTile(dg) + ' G',
      channelTile(db) + ' B',
    ];
    return lines.join('\n');
  }

  const api = {
    hashString: hashString,
    seededRandom: seededRandom,
    dateKey: dateKey,
    dailyTarget: dailyTarget,
    puzzleNumber: puzzleNumber,
    scoreGuess: scoreGuess,
    channelTile: channelTile,
    emojiGrid: emojiGrid,
    clampChannel: clampChannel,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.DailyHue = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

# Daily Hue

A tiny once-a-day color puzzle. Every calendar day there's one hidden color.
Nudge the R, G, and B sliders until your mix looks right, lock in a single
guess, and get a score out of 100 plus a spoiler-free emoji grid you can copy
and share.

- One puzzle per day, the same for everyone, chosen deterministically from the
  date — no backend, no accounts, no tracking.
- One guess only. The result is saved in your browser, so reopening the page
  the same day shows what you scored instead of letting you replay.
- The shareable grid shows how close each channel was (🟩 dead on → 🟥 way off)
  without revealing the actual color, so friends can play the same puzzle
  unspoiled.

## How to run

It's a static page with no build step.

Just open the file in a browser:

```
# from the project directory
open index.html        # macOS
xdg-open index.html    # Linux
```

Or serve it (needed if your browser blocks `localStorage` on `file://`):

```
python3 -m http.server 8000
# then visit http://localhost:8000
```

## How to test

Uses Node's built-in test runner — no dependencies to install.

```
node --test
```

You should see `# pass 10` and `# fail 0`.

## What "working correctly" looks like

1. Open `index.html`. You see a "mystery" swatch, a "your mix" swatch, and
   three sliders starting at 128.
2. Dragging any slider updates the "your mix" swatch color and its number in
   real time.
3. Click **Lock in my guess**. The mystery swatch reveals today's color, you
   get a score of `N / 100` (100 if you matched exactly), a short verdict, and
   a three-line emoji grid.
4. **Copy result** copies that grid to the clipboard. The copied text contains
   the puzzle number, your score, and one closeness tile per channel — and
   never the actual color values.
5. Reload the page on the same day: your guess and result come back instead of
   a fresh board. Come back tomorrow and the mystery color is different.

The automated tests cover the underlying rules: the daily color is stable for a
given day and changes the next, a perfect guess scores 100, closer guesses beat
farther ones, out-of-range input is clamped rather than crashing, and the
emoji grid never leaks the answer.

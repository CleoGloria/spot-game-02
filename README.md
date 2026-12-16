# LIGHT THE TOY SHOP — spot the difference, light the marquee

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400) [![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/CleoGloria/spot-game-02/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400) [![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/CleoGloria/spot-game-02/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Entered in [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400) on make.fun.

Two toy-shop shelves, almost twins — and the marquee over the shop is dark.
**Every difference you find lights one giant marquee bulb**, so the shop
lights up bulb by bulb as you hunt, beside a giant `FOUND x/y • z LEFT`
counter.

## What's in the shop

- **8 shops** (Sunny Corner Toys → Rainbow Grand Opening, all bright) growing
  from **5 to 10 differences** (60 in all), each panel a grid of **12–20 huge
  parametric canvas toys** — 14 kinds (rocket, teddy, duck, train, kite, drum,
  robot, boat, ball, car, plane, crown, fish, umbrella), grown from a seed
  (`?seed=`), never pictures.
- **7 structured mutation types**: recolour, vanish accessory, resize, flip,
  pattern (button count), accessory swap, and shift. Difficulty rises by
  design: resize shrinks from ×1.38 to ×1.18, shifts from 30px to 16px,
  recolours from far hues to shade shifts, while shelves get more crowded.
- Click **either panel**; found differences get a thick magenta ring and check
  badge in both. Wrong clicks cost 5 seconds, score, and your streak; streaks
  pay combo score per find.
- **3 hints per shop** ring a vague area (offset from the target), cost score,
  and cool down for 8 seconds.
- Countdown timer with bar, score, stars, S/A/B/C grade, accuracy, and
  persistent progress (stars and best scores per shop in localStorage).
- Keyboard + mouse (arrows + Enter hunt with a reticle), WebAudio synth pops
  and chimes with mute, pause, and restart.

## Run it

Static files, no build step, no network: serve `game/` with any static
server and open `game/index.html`.

Source is split one job per file under `game/src/`: `config` (shops and
tuning), `random` (seeded RNG), `toys` (parametric toy art), `scenes`
(shelf growing and mutations), `state` (hunt rules), `render` (art and HUD),
`input`, `audio`, `shots` (screenshot staging through the real rules), and
`main` (boot).

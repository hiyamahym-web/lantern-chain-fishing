# Lantern Chain Fishing — 24 Fish, 6 Spots, 12 Baits

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/hiyamahym-web/lantern-chain-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/hiyamahym-web/lantern-chain-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete, original fishing game that plays offline in a desktop browser
from its own static files — an entry for make.fun's
[Make the best fishing game](https://make.fun/bounty/best-fishing-game-20261213-1200) bounty.

**The chain, in one sentence:** hook a fish inside the perfect timing window
to build the **Lantern Chain** — each chain step lights another paper lantern
along the pier and draws rarer fish to the light (and raises every catch's
value), and at max chain x8 every lantern burns and the **Golden Koi**
surfaces under the shrine gate.

Art direction: **lantern-lit paper-cut winter lake** — layered cut-paper
mountains and pines, halftone knitwear, snow, moonlight on the water, and a
fluffy pink angler with her squirrel companion Maron guarding the creel.

## In the creel

**24 fish species** in 5 rarity tiers (Snow Minnow → Lanternfish Royal →
The Golden Koi, 7.7 kg, 999 coins) · **6 fishing spots** with their own sky,
clock and fish (Lantern Pier at dusk, Frozen Reed Bay at dawn, Moonlit
Falls, Snowpine Cove, Aurora Ice Hole, Golden Koi Shrine) · **12 shop
items** (6 baits that bend the odds, 6 upgrades: bamboo rod, silk line,
brass reel, lantern oil, lucky acorn charm, big wicker creel) · a catch log
with per-species records and the day's worth in coins and kilos · a
shrinking-ring perfect-hook window · tension reeling where the fish runs
and you must let go · chain x8 max, value x3.00 at full lanterns.

## Play it

```sh
node serve.ts   # then open http://localhost:8080
```

Hold `SPACE` to charge the cast, release to throw. When the bite ring
shrinks onto the gold, press `SPACE` — dead centre is a perfect hook and
lights the next lantern. Hold `SPACE` to reel, release while the fish runs,
and keep the tension needle in the green or the line snaps. `←`/`→` or
`1`–`6` change spot, `B` shop, `L` catch log, `G` numbered guide, `M` mute.
Mouse hold works too.

## Layout

- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` to the output and writes `dossier.json` with the vendored
  library.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/` — the game itself, static files only, one module per job:
  `config.js` (24 fish, 6 spots, 12 shop items), `world.js` (cast, bite,
  perfect window, Lantern Chain, tension, log, shop), `art.js` (paper-cut
  fish, lanterns, angler, squirrel), `render.js` (lake, HUD, log, shop,
  guide badges), `input.js`, `sound.js`, `shots.js` (staged screenshot
  scenes), `main.js`.
- `screenshots/` — 4 screenshots from the game's `?shot=` scenes: chain x5
  mid-reel with guide, catch log, shop, max-chain Golden Koi.
- `serve.ts` — a small static server for local play.

## License

MIT — see `LICENSE`.

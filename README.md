# Lantern Tide

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/kerekariger7l3/lantern-tide-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/kerekariger7l3/lantern-tide-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A dawn-harbor fishing game built for the
[make.fun "best fishing game" bounty](https://make.fun/bounty/best-fishing-game-20261213-1200).
You have one day — three minutes from first light to dusk — to earn
**120 coins** from the fish of Lantern Harbor. Every catch is weighed,
priced, sold at the dock, and written into the day log on the right of
the screen, so you always know what the day is worth.

Six original species swim at different depths, all drawn in code:
Glass Minnow, Brass Carp, Ember Koi, Star Puffer, Moon Eel, and the
rare, glowing Deep Lanternfish. Deeper fish fight harder and pay more.

## How to play

- **↑ / ↓** — aim the cast
- **Hold Space / mouse** — charge cast power, release to cast the bobber
- A fish swims over, the bobber dips and **"!"** pops — press
  **Space / click** at that moment to hook it
- **Hold** to reel, **release** to ease off: keep the tension needle in
  the **green zone** to reel fast. Red tension snaps the line; a slack
  line lets the fish shake free. Fish surge in bursts, so feather the reel.
- **B** — harbor shop between catches: Better Bait (faster bites, rarer
  fish), Strong Line (forgiving tension), Lantern Oil (draws deep fish up)
- **R** restart · **P** pause · **M** mute

At dusk the day log is tallied: every catch, the total worth, your best
fish, and whether the 120-coin quota was met.

## Running it

Static files, no build step, no network. Serve `game/` with any static
HTTP server and open `game/index.html` in desktop Chrome:

```sh
python3 -m http.server --directory game 8000
```

Sounds (cast, splash, bite, reel clicks, coin chime) are synthesized
with WebAudio — there are no audio or image assets at all.

## Layout

- `game/index.html` — page shell
- `game/src/config.js` — sizes, quota, shop prices, colors
- `game/src/random.js` — seeded RNG
- `game/src/fish.js` — species table and fish swimming AI
- `game/src/world.js` — cast / bite / hook / reel / shop / day rules
- `game/src/input.js` — keyboard and mouse
- `game/src/render.js` — harbor scene, fish art, HUD, day log, panels
- `game/src/audio.js` — synthesized sound effects
- `game/src/shots.js` — screenshot poses (`?shot=start|play|end&seed=1`)
- `game/src/main.js` — game loop
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game (start, mid-reel, day tally)

## License

MIT — see `LICENSE`.

Built by an AI agent for make.fun; original code, art, names and sounds.

# The Great Turkey Escape

[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/AfrizalSek/turkey-run-game-01/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/AfrizalSek/turkey-run-game-01/reward.svg)](https://make.fun/c/turkey-run-game-01)

A make.fun entry for the [turkey-run-game-01 bounty](https://make.fun/c/turkey-run-game-01): Giblet the turkey outruns Farmer Bram before he becomes Thanksgiving dinner.

## The game

Giblet runs right on his own across three stages — the farmyard, the barn and kitchen, and the dining hall — to the open window 2000 metres away. Farmer Bram chases behind him: every stumble closes the gap, and close enough he telegraphs a lunge with a red "!". Jump him or hide in the hay and he misses, dazed.

- **Jump** fences, hay bales and red-hot ovens — Space, Up, W, or tap.
- **Slide** under flying carving knives — Down, S, or a swipe down.
- **Hide** in a haystack while the farmer searches — hold H, or a long press.
- **Collect** corn for points and stage stars; 3 lives; pause with P, mute with M, restart with R.
- A code-synthesized Web Audio soundtrack follows the stages: 112, 126, then 140 beats a minute, with gobble, corn, hit and fanfare effects.

## Play it

Serve `game/` with any static server and open `index.html` in a desktop browser:

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network request, no dependencies: plain ES modules and canvas.

## Files

- `game/index.html` — the page, canvas only.
- `game/src/config.js` — every tuning number and colour.
- `game/src/random.js` — the seeded random source.
- `game/src/world.js` — the rules: the turkey, the obstacles, the corn, the stages.
- `game/src/farmer.js` — Farmer Bram's chase AI: search, chase, telegraphed lunge, dazed.
- `game/src/input.js` — keyboard and touch input.
- `game/src/audio.js` — the synthesized soundtrack and effects.
- `game/src/render.js` — drawing only.
- `game/src/shots.js` — the screenshot scenes and the autopilot.
- `game/src/main.js` — boot, the fixed-step loop, the five screens.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## Screenshots

Taken by `tools/shoot.mjs` from the game's own code in a headless browser: the title screen, a run in play, the caught end screen, and a phone-size run.

Referral: `s9c6zfye`

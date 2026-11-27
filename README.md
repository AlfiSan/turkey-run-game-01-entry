[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/AlfiSan/turkey-run-game-01-entry/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/AlfiSan/turkey-run-game-01-entry/reward.svg)](https://make.fun/c/turkey-run-game-01)

# Turkey Run — The Great Thanksgiving Escape

A turkey escape game built for the [make.fun turkey-run-game-01 bounty](https://make.fun/c/turkey-run-game-01): the farmer wants you for Thanksgiving dinner, the oven is already lit, and the forest is 900 metres away.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open http://localhost:8080) — no build step, no network, everything is plain static files.

- **SPACE / ↑** — jump
- **↓** — duck, and hide in the hay / crates / cupboards when the farmer closes in
- **→** — sprint (the farmer gains on you when you dawdle)
- **M** — mute, **R** — restart

Run through three stages — the Farmyard, the Barn, the Kitchen — jumping fences, dodging falling carving knives and the glowing oven, grabbing corn for points. The farmer chases you the whole way: get too slow or stumble and he closes in; let him touch you and dinner is served. Reach 900m and the forest is yours.

## What is in here

- `game/` — the game: `index.html` plus one ES module per job under `game/src/` (`config`, `audio`, `input`, `turkey`, `farmer`, `obstacles`, `world`, `hud`, `screens`, `main`, `shots`). All art is drawn on canvas and all sound is synthesized with WebAudio — no assets, no libraries, nothing fetched.
- `screenshots/` — four real renders of the game (gameplay cover, title, caught, escaped).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output folder and writes `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `serve.ts` — a tiny static server for local play-testing.

## Screenshots

The cover is a run in play in the Barn: the turkey mid-jump over a fence, a carving knife dropping in, the farmer right behind, HUD showing score, distance to the forest and three lives.

An original game: its turkey, farmer, farm and kitchen are drawn here for this bounty, with an autumn palette and no borrowed characters, art or music.

# Gobble Dash — The Great Turkey Escape

A turkey escape game for the [turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01) bounty on make.fun.

Thanksgiving is coming, and the farmer is coming faster. Run 1000 m through the
farmyard to the forest: jump the fences and the burning oven, slide under the
swinging carving knife, grab the corn, and don't stumble three times — the
farmer is right behind you.

## Play

Serve `game/` with any static server (`node serve.ts`, then open
http://localhost:8080) and play in a desktop browser, no network needed.

- **Space / ↑ / click** — jump (press again in the air for a second flap)
- **↓** — slide under the carving knife
- **R** — run again after being caught or escaping

HUD shows score, distance to the forest, and three hearts. Escape at 1000 m;
three stumbles and the farmer has you.

## Build

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the vendored make.fun library:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are staged from the game's own code (`?shot=title|play|caught|escaped&seed=7`),
each one a real frame of a simulated run, so the same seed always gives the same shot.

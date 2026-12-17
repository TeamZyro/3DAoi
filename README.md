# Aoi Kingdom — 3D Village Battle Game

A Clash-of-Clans-style 3D village strategy game with its own sky-island crystal & sakura style. Build your village, train troops, raid enemy bases, and grow your Crystal Core.

## Play

Serve the folder and open it in any modern browser (phone friendly, portrait). No build step.

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Progress saves in your browser (localStorage).

## What's inside

- **Home village** — Crystal Core up to Lv8, collectors/storages (Gold, Elixir, Dark Crystal), builders with timers, Edit Mode (drag/move/rotate walls, defense ranges), day/night themes, sceneries, decorations
- **Defenses & traps** — Cannon, Crystal/Thunder/Frost/Petal towers, Inferno Crystal, Sky Eagle, Monolith, crafted defenses (Hero Hunter, Hot Candle, Cake Launcher), Revenge Tower, spring/boom/tornado traps and more
- **Troops** — 22 elixir troops, 12 dark troops, 15 super troops (boost system), 6 event troops, 12 preset squads
- **Spells** — 23 spells (elixir, dark and event) with slot housing
- **Heroes** — 6 heroes (4 per raid), 12 pets, 38 equipment pieces upgraded with ores
- **Siege machines** — 9 machines carrying Guild troops
- **Magic items** — Books, Hammers, Potions, Runes, Snacks, helpers, hero skins, emotes
- **Builder Base** — second island with its own troops, heroes, Clock Tower and Versus battles (simulated opponents)
- **Guild Capital** — 9 districts, capital raids, Raid Medals (simulated guild)
- Campaign (15 villages), league, achievements, daily challenges/rewards, quests
- **Music, voice & SFX** — 3 original looping themes (village/battle/Builder Base, crossfading), hero/battle voice lines, 40 fight/build/UI sound effects; Sound/Music/Voice toggles in Settings

## Project structure

```
index.html          slim page: DOM containers + ordered script tags
css/                main.css (layout/HUD), ui.css (screens/themes)
js/data/            data tables: buildings, troops, spells, heroes, levels, items...
js/core/            state, save/load, audio, input/camera, grid/pathfinding
js/world/           Three.js scene, island, 3D models, effects
js/game/            UI screens, battle logic, home sim, Builder Base, Guild Capital
js/vendor/          three.min.js
assets/audio/       music loops (village/battle/builder) + 14 voice lines + 40 SFX,
                    stored as base64 text (.mp3.b64) — see assets/README.md
tools/              encode-audio.py — turn an .mp3 into .mp3.b64 for the repo
docs/               ARCHITECTURE.md — where everything lives, how to add content
```

Scripts are classic (not modules) and load in a fixed order — see
`docs/ARCHITECTURE.md` before reordering or adding files.

## Notes

- Single-player: Guild/Capital/Versus opponents are simulated and labelled in-game. Real multiplayer would need a server.
- English UI, phone/mini-app optimized (big touch targets, safe areas).

Made by TeamZyro.

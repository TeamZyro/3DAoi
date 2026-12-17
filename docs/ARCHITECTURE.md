# Aoi Kingdom — Architecture

The game was originally one self-contained `index.html` (2.4 MB). It is now split
into ordered **classic scripts** (not ES modules) that share one global scope,
loaded with `defer` in exactly the original order. No build step, no bundler —
GitHub Pages and any static server work as-is. Code was only moved, not rewritten.

## Load order (index.html)

1. `js/vendor/three.min.js` — Three.js (was embedded as a base64 data URI)
2. `js/data/*` — data tables: buildings, troops, siege, heroes/pets/equipment,
   items, spells, levels, defenses, builder/capital
3. `js/core/*` — errors, state, save/load, audio, grid/pathfinding, input/camera
4. `js/world/*` — Three.js scene, island, 3D models, effects
5. `js/game/*` — UI screens, battle logic, home sim, builder base, guild capital
6. `js/game/boot.js` — init, loads last

Files are interleaved in the original section order (see `index.html`), e.g.
data files come before state, models before UI. **Do not reorder script tags**
without testing — later files use globals defined by earlier ones, and function
declarations are only hoisted within their own file.

## Where things live

| Want to change… | File |
|---|---|
| Troop stats/cost/housing | `js/data/troops.js` (`TROOPS`) |
| Building stats/cost/unlocks | `js/data/buildings.js` (`TYPES`, `CORE_UNLOCKS`) |
| Defense damage/range/modes | `js/data/defenses.js` + `TYPES` in buildings |
| Spell stats | `js/data/spells.js` (`SPELLS`) |
| Hero/pet/equipment stats | `js/data/heroes.js` |
| Raid/campaign enemy levels | `js/data/levels.js` (`ENEMIES`) |
| Magic items/helpers/skins | `js/data/items.js`, `js/game/helpers.js`, `js/game/collections.js` |
| Builder Base / Capital data | `js/data/builder-capital.js` |
| Save format / migration | `js/core/save.js` |
| Raid logic, deploy, spells in battle | `js/game/battle.js` |
| Defense firing / guards / pet AI | `js/game/defense-ai.js` |
| Troop special mechanics | `js/game/battle-troops.js` |
| Siege behavior in battle | `js/game/battle-siege.js` |
| Shop/army/HUD screens | `js/game/ui-hud.js` |
| 3D models | `js/world/*-models.js`, `js/world/decorations.js` |
| Textures (procedural canvas) | `js/world/scene.js` |
| Sounds/music | `js/core/audio.js` + `assets/audio/*.mp3.b64` |
| Simple/pro/phone UI layers | `js/game/simple-ui.js`, `pro-ui.js`, `fix-ui.js`, `phone-ui.js`, `content-ui.js`, `raid-ui.js`, `festival-ui.js` (loaded in that order, before boot) |
| Story / matchmaking-feel | `js/game/story-multi.js`, `js/game/polish3.js` |
| PWA install + offline | `manifest.webmanifest`, `sw.js`, `js/core/pwa.js`, `assets/icons/` (see `docs/MINI-APP.md`) |
| Touch, drag, camera | `js/core/input-camera.js` |
| Styles | `css/main.css`, `css/ui.css` |

## Adding new content

- **New troop:** add entry to `TROOPS` in `js/data/troops.js`, add its kind to
  the right order list (`ELIXIR_ORDER`/`DARK_ORDER`/…), add a model builder in
  `js/world/troop-models.js`, special mechanics (if any) in
  `js/game/battle-troops.js`.
- **New building/defense:** add to `TYPES` + `SHOP_ORDER` in
  `js/data/buildings.js`, model in `js/world/building-models.js`, firing logic
  (if defense) in `js/game/defense-ai.js`.
- **New spell:** add to `SPELLS` in `js/data/spells.js` + cast logic in
  `js/game/battle.js`.
- **New level/enemy base:** edit `ENEMIES` in `js/data/levels.js`.

## Assets

3D models are built from Three.js geometry in `js/world/` and textures are
drawn on canvas at runtime (`js/world/scene.js`); in-game icons are emoji/CSS.
Audio is real files: 3 music loops, 14 voice lines and 40 SFX in
`assets/audio/`, stored as base64 text (`.mp3.b64`) so they survive text-only
push tools — see `assets/README.md`. PWA icons live in `assets/icons/`.

## PWA / offline

`sw.js` precaches the app shell (every CSS/JS file `index.html` references)
with relative URLs, network-first online and cache fallback offline; audio
caches on demand. After adding/renaming a script, update `PRECACHE` in
`sw.js`, bump `CACHE_VERSION`, and run `python3 tools/check-pwa.py`.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

A local server is recommended (some browsers restrict `file://` script loading).
Progress saves in `localStorage`.

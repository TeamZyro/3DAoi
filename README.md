# Aoi Kingdom — 3D Village Battle Game

A Clash-of-Clans-style 3D village strategy game with its own sky-island crystal & sakura style. Build your village, train troops, raid enemy bases, and grow your Crystal Core.

## Play

Serve the folder and open it in any modern browser (phone friendly, portrait). No build step.

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Progress saves in your browser (localStorage, with a rotating backup save).

**Install / offline:** the game is an installable PWA — open the hosted link on
a phone and use the browser's "Install app / Add to Home screen" (an in-game
install pill appears when the browser offers it). After the first load the
village works offline; online players always get the newest build first
(network-first service worker, `sw.js`). Mini-app wrapping notes and checklist:
`docs/MINI-APP.md`.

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
assets/icons/       PWA icons (192/512/maskable PNG + SVG)
manifest.webmanifest + sw.js   installable PWA, offline cache (relative paths,
                    safe on GitHub Pages subpaths)
tools/              encode-audio.py — turn an .mp3 into .mp3.b64 for the repo;
                    check-pwa.py — verify manifest/icons/precache stay in sync
docs/               ARCHITECTURE.md — where everything lives, how to add content;
                    MULTIPLAYER.md — real-server plan; MINI-APP.md — PWA/mini-app checklist
```

Scripts are classic (not modules) and load in a fixed order — see
`docs/ARCHITECTURE.md` before reordering or adding files.

## Notes

- Single-player: Guild/Capital/Versus opponents are simulated and labelled in-game. Real multiplayer would need a server.
- English UI, phone/mini-app optimized (big touch targets, safe areas).

Made by TeamZyro.

## Story, layouts & matchmaking-feel
- **Story Campaign**: 30 levels in 3 chapters (Sakura Fields, Crystal Caves, Storm Peaks)
  with chapter story, per-level objective teaching one mechanic, stars saved, full loot once.
- **Village Edit Mode**: 3 layout slots (L2 at Core 2, L3 at Core 4), Remove All to tray,
  drag any building (Army Camps, Hero Hall, Pet House, decorations), wall paint-drag,
  wall-row rotate, Erase tool, Scout view (defense range rings + coverage warnings).
  Camp troops follow their camp; heroes follow the Hero Hall altar position.
- **Defense**: enemy bases are layered (Core center, splash inner, point defenses mid,
  storages spread, camps outside walls, trap funnels). Defense Log shows layout tips
  (uncovered storage, weak side, anti-air count).
- **Matchmaking-feel (simulated, honest)**: Find a Match by Core+trophies, Next costs gold,
  shield after hard defense (attacking breaks it), Battle Log, Revenge list,
  weekly Practice League and simulated Guild War. Real online multiplayer needs a
  server — architecture plan in `docs/MULTIPLAYER.md`.

## Polish systems
- **Layout presets**: Farming / Trophy / War auto-arrange with preview, Apply and Undo.
- **Army presets & quick train**: 3 saved armies, one-tap quick train (missing troops/spells only), Repeat Last Army.
- **Attack confirmation**: army/spells/heroes/pets/guild/siege review with low-army and hero-training warnings.
- **Guild Chat (simulated, labelled)**: post messages, simulated replies, troop donation requests.
- **Bonuses**: Daily Star Bonus (5 stars/day) and League Bonus on wins; overflow converts to crystals.
- **Village life**: gem-box obstacles to clear, Builder Suggested Upgrades ranked by value.
- **Professional UI**: clean profile (avatar level ring, XP bar, stats grid, progress
  bars, guild card, grouped menu rows) and one purple/gold/sakura design system
  across shop, army, heroes, bag, guild, league, story and result screens
  (`js/game/pro-ui.js` + PRO section in `css/ui.css`).
- **Simple phone layout**: home is just ATTACK / BUILD / ARMY / MORE; shop and army
  use tabs; coach marks teach train → Story → build; simple Settings + How to Play.
- **Raid clarity**: deploy bar hero/spell groups with a selected-card hint pill,
  sticky END button, hero ability HP% + low-HP pulse hint, result screen shows why
  each star was earned, bigger HP bars and defense range rings.
- **Battle AI**: troops unstick and retarget, healers stick to their tank, squads
  focus one wall segment, guards spread fire and leash back to their post.
- **Sakura Festival**: weekly challenges, a visiting gift-giver and treasure
  chests (simulated, labelled), photo mode that hides the HUD.
- **Economy**: no storage deadlocks up to Core Lv8, gentler late-game upgrade
  costs, collectors hold more while you are away, daily reward from day one.

## Changelog

### 2026-12-17 — phone-first polish + PWA
- Simple home layout (ATTACK / BUILD / ARMY / MORE), professional profile,
  shop/army tabs, one coach tutorial that never covers the buttons.
- Phone portrait fixes: HUD fits 360px, village camera fits portrait,
  compact resource numbers (12.5k), deploy bar scroll + sticky END,
  shop/army scroll preserved across buy/train.
- Raid clarity: hero/spell deploy groups, selected-card hint, hero ability
  HP% + low-HP pulse, star reasons on the result screen, bigger HP bars.
- Battle AI: troops unstick/retarget, sticky healers, focused wall breaks,
  guard leash/spread-fire/kite.
- Story chapter rewards + BOSS labels, league progress, guild war scoreboard,
  simple Settings + How to Play.
- Sakura Festival weekly challenges, village visitor, treasure chests,
  photo mode (simulated systems are labelled in-game).
- Economy: gentler late-game upgrade costs, bigger collector storage,
  daily reward claimable from day one, save backup + corrupt-save recovery,
  welcome-back offline summary.
- PWA: installable, offline cache, portrait standalone. PNG icons also ship
  as `.png.b64` text; `.github/workflows/decode-icons.yml` decodes them on
  GitHub (the push connector is UTF-8-only, same as the audio `.mp3.b64`).

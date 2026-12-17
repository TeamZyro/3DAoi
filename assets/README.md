# Assets

Most visuals are generated in code; audio lives here as real files.

- **3D models** (buildings, troops, heroes, pets, siege, decorations):
  built from Three.js geometry in `js/world/*-models.js`
- **Textures**: drawn on canvas at runtime in `js/world/scene.js`
- **Icons**: emoji + CSS (`css/main.css`, `css/ui.css`)
- **Sound effects**: real files in `assets/audio/sfx/` (synthesized fallback in `js/core/audio.js`)
- **Three.js library**: `js/vendor/three.min.js`

## Audio (`assets/audio/`)

Music and voice are wired in `js/core/audio.js` (relative paths, lazy-loaded
after the first tap; Settings has Sound / Music / Voice toggles).

**Format: `.mp3.b64`** — every audio file is stored as base64 text
(76-char lines) so the whole repo stays plain UTF-8 text. The loader in
`js/core/audio.js` fetches the `.b64` file, decodes it back to the exact
MP3 bytes in the browser, and plays it. To recover an MP3 locally:
`base64 -d village-theme.mp3.b64 > village-theme.mp3` (byte-identical).

### Music — `assets/audio/music/` (original, code-composed, seamless loops)

| File | Plays when |
|---|---|
| `village-theme.mp3.b64` (40s) | Home village + Guild Capital |
| `battle-theme.mp3.b64` (36s) | Raids / campaign / defense test |
| `builder-theme.mp3.b64` (30s) | Builder Base |

Tracks crossfade on screen change. If a file is missing, the old synthesized
loop plays instead — the game never breaks.

### Voice — `assets/audio/voice/` (14 lines)

`welcome` (first tap on home), `battle-start`, `victory`, `defeat`,
hero deploy lines (`queen/king/warden/champion/prince/duke-deploy`),
`queen-ability`, `king-ability`, and first-deploy-per-battle
`knight-deploy` / `archer-deploy`. One line at a time, anti-spam throttled.


### Sound effects — `assets/audio/sfx/` (40 sounds, original synthesized)

UI: `ui-click`, `ui-open`, `ui-close`, `error` ·
Collect: `coin-collect`, `elixir-collect`, `gem-collect` ·
Build: `build-place`, `build-start` (hammering), `build-complete`,
`upgrade-complete`, `train-complete`, `deploy-troop` ·
Fight: `sword-swing`, `sword-hit`, `arrow-shoot`, `arrow-hit`,
`cannon-fire`, `cannon-hit`, `mortar-fire`, `explosion-small`,
`explosion-big`, `building-collapse`, `wall-break`, `dragon-roar`,
`dragon-fire` ·
Spells: `lightning`, `freeze`, `heal`, `rage`, `jump-spell`, `poison` ·
Traps/hero: `trap-trigger`, `spring-launch`, `hero-ability` ·
Rewards: `star-earn`, `victory-sting`, `defeat-sting`, `chest-open`,
`level-up`.

Existing `SFX.<method>()` call sites are routed to these files in
`js/core/audio.js` (`SFX_METHOD_MAP`); direct hooks use
`playSfx("name")`. Per-sound throttle + max 8 concurrent; Sound toggle
respected; if a file is missing/still loading, the old synthesized
sound plays instead. Add a sound the same way as a voice line, put it
in `assets/audio/sfx/`, and register it in `SFX_NAMES`.

### Replace / add a voice line

Audio is committed as base64 text, never as raw `.mp3`. Encode with the
helper script (it writes `<name>.mp3.b64` next to the MP3):

```bash
# replace an existing line: same name, re-encode, remove the raw mp3
python3 tools/encode-audio.py --remove-source assets/audio/voice/welcome.mp3

# or plain shell equivalent:
base64 -w 76 welcome.mp3 > assets/audio/voice/welcome.mp3.b64
```

1. Make a short `.mp3` (mono/stereo, ~128kbps), name it e.g. `my-line.mp3`.
2. Encode it: `python3 tools/encode-audio.py --remove-source my-line.mp3`
   and put `my-line.mp3.b64` in `assets/audio/voice/` (music goes in
   `assets/audio/music/` the same way). Do not commit the raw `.mp3`.
3. To replace: reuse the same filename — done.
4. To add: register it in `VOICE_FILES` in `js/core/audio.js` with the
   `.mp3.b64` path, then call `playVoice("your-line")` (or
   `battleVoiceOnce("key","your-line")` for once-per-battle) from the game
   event. Hero deploy lines map via `HERO_VOICE` in the same file.

Put future real assets (images, GLTF models) in this folder and reference
them by relative path, e.g. `assets/images/logo.png`.

# Assets

No external asset files yet — everything is generated in code:

- **3D models** (buildings, troops, heroes, pets, siege, decorations):
  built from Three.js geometry in `js/world/*-models.js`
- **Textures**: drawn on canvas at runtime in `js/world/scene.js`
- **Icons**: emoji + CSS (`css/main.css`, `css/ui.css`)
- **Sounds/music**: synthesized with WebAudio in `js/core/audio.js`
- **Three.js library**: `js/vendor/three.min.js`

Put future real assets (images, GLTF models, audio files) in this folder and
reference them by relative path, e.g. `assets/images/logo.png`.

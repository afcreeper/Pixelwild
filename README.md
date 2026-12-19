# Pixelwild

Pixelwild is a browser-first game player. Its featured built-in game is **Wildbound**, a creature-catching adventure RPG set in the Greenwild Region.

## Play

Open the deployed site or serve the repository root with a local web server. Select **Play Pixelwild** to launch Wildbound.

## Wildbound

- Explore a top-down pixel-art-inspired world.
- Choose one of three starter companions.
- Find wild creatures in tall grass and encounter them in turn-based battles.
- Catch creatures with Capture Orbs, heal with Trail Berries, and build a team of up to six.
- Save your adventure locally in your browser.

### Controls

- **WASD** or arrow keys — move
- **E** — interact (more interactions planned)
- Touch direction pad — move on mobile
- **Esc** — pause

Progress is stored in this browser using local storage. Clearing site data removes the local save.

## Add games

Use **Import HTML game** to add a self-contained `.html` or `.htm` game (up to 8 MB). Imported games are stored in this browser's IndexedDB library and can be launched from the player. Imported HTML runs in a sandboxed iframe; some games that depend on external files, server APIs, or special browser permissions may need to be packaged as a self-contained page to work.

The library is local to the browser and device. Clearing site data removes imported games.

## Project structure

- `index.html` — Pixelwild Player launcher and library
- `player.css` / `player.js` — player interface, IndexedDB library, HTML import and sandboxed runtime host
- `wildbound.html`, `wildbound.css`, `wildbound.js` — featured creature-catching RPG
- `play.html`, `style.css`, `main.js` — original 3D voxel sandbox, retained in the repository
- `engine/pixelwild_core.cpp` — C++ gameplay systems compiled to WebAssembly
- `data/game.json` — original sandbox block registry and world/time configuration
- `build/pixelwild_core.js` and `.wasm` — generated WebAssembly runtime

## WebAssembly build

The `.github/workflows/build-wasm.yml` workflow compiles the C++ core with Emscripten when engine sources change.

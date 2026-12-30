# Our Little Memory Run ❤️

An interactive 3D endless-runner relationship memory game built with React, Vite, Three.js, React Three Fiber, and Drei.

Run through a dreamy pastel sunset city, dodge cozy obstacles, collect glowing Polaroid photographs to unlock personalised memories, revisit them in the Memory Album, and reach the sunset pavilion together to celebrate 2026 & welcome 2027.

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

## Customising Your Memories & Photos

1. Drop your real couple photographs into `public/assets/photos/` (for example `memory1.jpg`, `memory2.jpg`, etc.).
2. Open `src/data/memories.js` and edit:
   - `MEMORIES`: photo path, title, personal message, date, and category.
   - `FINAL_MESSAGE`: the heartfelt New Year ending message and title.
   - `CHARACTER_INFO`: optional display names for the Boy and Girl characters.
3. No gameplay code changes are required!

## Controls

- **Desktop:** `←` / `→` (or `A` / `D`) to switch lanes, `↑` / `Space` / `W` to jump, `↓` / `S` to slide, `Esc` to pause.
- **Mobile:** Swipe left, right, up, or down, and use the on-screen pause button.

## Project Structure

- `src/components/Game.jsx` — 3D canvas, camera rig, lighting, sky dome, floating hearts & sunset pavilion ending.
- `src/components/Player.jsx` — Stylised 3D Boy & Girl characters with running, jumping, sliding & idle animations.
- `src/components/Track.jsx` — Three-lane track, city buildings, trees, lamps, arches & clouds.
- `src/components/Obstacles.jsx` — Jump hurdles, slide ribbon arches & lane-switch pastel trams.
- `src/components/Collectibles.jsx` — Floating glowing Polaroid collectibles.
- `src/components/MemoryPopup.jsx` — Pause-on-collect Polaroid memory popup.
- `src/components/MemoryAlbum.jsx` — Persistent Polaroid grid album saved in `localStorage`.
- `src/components/StartScreen.jsx` — Main menu over the live 3D scene showing both characters together.
- `src/components/CharacterSelection.jsx` — Interactive character picker.
- `src/components/GameHUD.jsx` — Minimal gameplay HUD & mobile touch-friendly controls.
- `src/components/FinalScreen.jsx` — Sunset ending overlay with New Year message.
- `src/data/memories.js` — Editable memories, final message & character info.
- `src/hooks/useGameControls.js` — Keyboard and mobile swipe handlers.
- `src/utils/gameLogic.js` — Lane math, forgiving collisions, spawn generator & `localStorage` helpers.
- `src/utils/audioManager.js` — Procedural Web Audio API background music & sound effects (unlocked on first interaction).

## Production Build

```bash
npm run build
npm run preview
```

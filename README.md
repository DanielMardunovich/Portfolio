# Daniel Mardunovich – Portfolio

A portfolio you can play. Walk around a small pixel-art town: NPCs are projects and socials, and buildings open things like *About me* (the coffee shop) or the CV (the town hall). Recruiters can skip the walking: the menu bar walks you straight to anything, and **Skip game** shows a plain list view.

Built with React 19 and Vite. The town is drawn on a `<canvas>` with Kenney's CC0 *Tiny Town*, *Tiny Battle* (water only) and *Tiny Dungeon* (characters) tiles.

**Controls:** WASD / arrow keys or click/tap to walk · E / Enter / Space to talk · Esc to close.

## Development

```bash
npm install
npm run dev      # local dev server
npm run lint     # ESLint
npm run build    # production build into dist/
npm run deploy   # build and publish dist/ to GitHub Pages
```

The site is served from `/Portfolio/` (see `base` in `vite.config.js`), so asset paths are built with `import.meta.env.BASE_URL`.

## Editing content

- **`src/content/places.js`**: everything in the town. Each entry is either an `npc`
  (placed at a tile, with a sprite from `public/Units/peopleNShiz.png` or its own
  16×16 `spriteImage`) or a `building` (linked to a building id in `src/town/townMap.js`).
  The `text` is the short speech-box line.
- **`src/content/projects/*.js`**: the full project pages (overview, details, GIF,
  process images, features with code samples) shown in the info panel. An entry in
  `places.js` links to one with `details:`.

## Layout

```
src/
  App.jsx                 screens: title → town ↔ list view
  content/places.js       ← who/what is in the town
  content/projects/       ← full project pages
  components/
    TownGame.jsx          canvas + floating name labels
    Hud.jsx               menu bar (Projects / About / Contact / CV / Skip)
    Dialog.jsx            speech box
    InfoPanel.jsx         full project page with slideshow, process images and code viewer
    TitleScreen.jsx
    PortfolioList.jsx     plain "skip the game" view
  town/
    townMap.js            the hand-built town (layers, buildings, collision)
    engine.js             game loop: movement, camera, input, drawing
    pathfind.js           BFS for click-to-walk
    sheets.js             sprite-sheet loading and tile drawing
  map/                    earlier wave-function-collapse map generator (not used by the town yet)
public/
  TileMap/                fantasyVillage.png, waterNStuff.png (+ older sheets)
  Units/peopleNShiz.png   characters
  GameLogos/, Icons/      project art and social icons
  <Project>Images/, <Project>Code/, Me/   images, code samples and CVs for the project pages
```

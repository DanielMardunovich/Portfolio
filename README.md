# Daniel Mardunovich – Portfolio

A portfolio site in the style of a turn-based tactics game. On every visit it generates a fresh battle map with wave function collapse: rivers, lakes and bridges, with units placed on top.

Built with React 19 and Vite, and drawn on a pixel-art `<canvas>`.

## Development

```bash
npm install
npm run dev      # local dev server
npm run lint     # ESLint
npm run build    # production build into dist/
npm run deploy   # build and publish dist/ to GitHub Pages
```

The site is served from `/Portfolio/` (see `base` in `vite.config.js`), so asset paths are built with `import.meta.env.BASE_URL`.

## Layout

```
src/
  App.jsx              root: map + title overlay
  game/                game state (phase, turn, units)
    GameProvider.jsx   context provider
    gameContext.js     context + useGame() hook
    phases.js          TITLE → MAP_INTRO → MAP_IDLE
    units.js           unit factory and sprite coordinates
    initialUnits.js    starting unit placement
  map/
    BattleMap.jsx      canvas component: loading, input, resize
    render.js          drawing (tiles, units, cursor, grid)
    wfc.js             map generator (WFC + river/bridge post-passes)
    tiles.js           tile definitions and spawn weights
    edges.js           hand-authored tile adjacency rules
    symmetry.js        mirrors adjacency rules in both directions
  ui/TitleOverlay.jsx  "click to continue" title screen
public/                sprite sheets, project logos, social icons
```

To change the map, edit spawn weights in `tiles.js` and the allowed neighbours in `edges.js`. `enforceSymmetry` fills in the reverse rules automatically.

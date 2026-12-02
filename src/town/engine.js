import { findPath } from "./pathfind";
import { drawTile, drawTileSway, TILE } from "./sheets";
import { parseKey } from "./townMap";

const STEP_SECONDS = 0.16; // time to walk one tile
const BRACKET = ["people", 0, 5];
const GRASS = "#84c669";

const KEY_DIRS = {
  ArrowUp: [0, -1], w: [0, -1], W: [0, -1],
  ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
  ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0],
  ArrowRight: [1, 0], d: [1, 0], D: [1, 0],
};
const INTERACT_KEYS = new Set(["e", "E", "Enter", " "]);

const HUD_CSS_PX = 100; // space kept clear for the menu bar (and labels just below it) at the top

/** Picks an integer zoom that shows roughly 24×15 tiles, never below 2×. */
function pickScale(cssW, cssH) {
  return Math.max(2, Math.floor(Math.min(cssW / (TILE * 24), cssH / (TILE * 15))));
}

/**
 * Builds interaction info for each place:
 *  - tiles: where the place is drawn (for click targets)
 *  - standOn: tiles the player must stand on to interact
 *  - focus: tile to highlight when the player is close
 *  - anchor: world-pixel point the name label sits above
 */
function resolvePlaces(map, places) {
  return places.map(place => {
    if (place.kind === "npc") {
      const { x, y } = place.at;
      return {
        ...place,
        tiles: [{ x, y }],
        standOn: [
          { x, y: y + 1 },
          { x, y: y - 1 },
          { x: x - 1, y },
          { x: x + 1, y },
        ].filter(t => t.x >= 0 && t.y >= 0 && t.x < map.width && t.y < map.height && !map.solid[t.y][t.x]),
        focus: { x, y },
        anchor: { x: (x + 0.5) * TILE, y: y * TILE - 2 - (place.float ? 5 : 0) }, // above a hovering NPC's highest point
      };
    }

    const b = map.buildings.find(b => b.id === place.building);
    if (!b) throw new Error(`Place "${place.id}" refers to unknown building "${place.building}"`);
    const tiles = [];
    for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) tiles.push({ x, y });
    return {
      ...place,
      tiles,
      standOn: [{ x: b.door.x, y: b.door.y + 1 }],
      focus: b.door,
      anchor: { x: (b.x + b.w / 2) * TILE, y: b.labelAbove ? b.y * TILE - 2 : (b.y + 1) * TILE + 2 },
    };
  });
}

// Tiles of scenery drawn around the map on every side, so scrolling past the
// edge (or a screen bigger than the town) shows more countryside instead of
// flat colour. The main street carries on off the top and bottom.
const MARGIN = 8;
const GRASS_TILES = [["village", 0, 0], ["village", 1, 0], ["village", 2, 0]];
const ROAD_TILES = new Set(["village,0,2", "village,1,2", "village,2,2"]);
const SCENERY = [
  [["village", 4, 0], ["village", 4, 1]], // tall green tree (top, trunk)
  [["village", 5, 0]], // bush
  [["village", 3, 0], ["village", 3, 1]], // tall orange tree
];

// ---------- ambient animation ----------

// Tree tiles that sway, and how many of their top rows move (the rest is
// trunk and stays put). Tops of tall trees move as a whole.
const SWAY_SPLIT = {
  "village,4,0": TILE, "village,3,0": TILE, // tall tree tops
  "village,4,1": 10, "village,3,1": 10, // tall tree lower halves (trunk fixed)
  "village,5,0": 7, // bush
};
const TREE_TOPS = new Set(["village,4,0", "village,3,0"]);
const PERSON_SPLIT = 10; // people sway from the waist up

const REDUCE_MOTION =
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const hash = (x, y) => (Math.abs(Math.imul(x * 374761393 + y * 668265263, 1274126177)) % 1000) / 1000;

/** -1, 0 or +1: a slow pixel sway, spending some time at rest. */
function swayOffset(time, phase, period, threshold) {
  if (REDUCE_MOTION) return 0;
  const s = Math.sin(time / period + phase * Math.PI * 2);
  return Math.abs(s) > threshold ? Math.sign(s) : 0;
}

const WATER_BASE = [117, 227, 255];
const WATER_LIGHTS = [[217, 247, 255], [159, 235, 255]];

/** Second frame for a water tile: every light wave pixel nudged one step right. */
function waterFrame(sheets, ref) {
  const c = document.createElement("canvas");
  c.width = TILE;
  c.height = TILE;
  const g = c.getContext("2d");
  drawTile(g, sheets, ref, 0, 0);
  const img = g.getImageData(0, 0, TILE, TILE);
  const src = new Uint8ClampedArray(img.data);
  const d = img.data;
  const is = (i, rgb) => src[i] === rgb[0] && src[i + 1] === rgb[1] && src[i + 2] === rgb[2];
  const isLight = i => WATER_LIGHTS.some(rgb => is(i, rgb));
  const isWater = i => is(i, WATER_BASE) || isLight(i);
  for (let i = 0; i < d.length; i += 4) {
    if (isLight(i)) d.set(WATER_BASE, i);
  }
  for (let y = 0; y < TILE; y++) {
    for (let x = 0; x < TILE; x++) {
      const i = (y * TILE + x) * 4;
      if (!isLight(i)) continue;
      const j = x + 1 < TILE && isWater(i + 4) ? i + 4 : i;
      d.set(src.subarray(i, i + 3), j);
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

function prerenderMap(map, sheets) {
  const swayers = []; // trees drawn each frame instead of baked in
  const addSwayer = (ref, x, y) => {
    const key = ref.join(",");
    const base = TREE_TOPS.has(key) ? y + 1 : y; // a tree's top and trunk share timing
    swayers.push({ ref, x, y, split: SWAY_SPLIT[key], phase: hash(x, base) });
  };
  const canvas = document.createElement("canvas");
  canvas.width = (map.width + MARGIN * 2) * TILE;
  canvas.height = (map.height + MARGIN * 2) * TILE;
  const ctx = canvas.getContext("2d");
  const at = (x, y) => [(x + MARGIN) * TILE, (y + MARGIN) * TILE];

  // Countryside: grass with the same mix of tufts and flowers as the town.
  const terrain = map.layers[1];
  for (let y = -MARGIN; y < map.height + MARGIN; y++) {
    for (let x = -MARGIN; x < map.width + MARGIN; x++) {
      if (x >= 0 && y >= 0 && x < map.width && y < map.height) continue;
      const h = Math.abs(Math.imul(x * 73856093 ^ y * 19349663, 2654435761)) % 100;
      drawTile(ctx, sheets, h < 70 ? GRASS_TILES[0] : h < 93 ? GRASS_TILES[1] : GRASS_TILES[2], ...at(x, y));
    }
  }
  // The main street continues past the top and bottom edges.
  for (let x = 0; x < map.width; x++) {
    for (const [edge, from, to] of [[0, -MARGIN, 0], [map.height - 1, map.height, map.height + MARGIN]]) {
      const ref = terrain.get(`${x},${edge}`);
      if (!ref || !ROAD_TILES.has(ref.join(","))) continue;
      for (let y = from; y < to; y++) drawTile(ctx, sheets, ref, ...at(x, y));
    }
  }

  // A few trees and bushes dotted around the countryside (never on the road,
  // and not right against the town edge).
  const roadCols = new Set();
  for (let x = 0; x < map.width; x++) {
    const ref = terrain.get(`${x},0`);
    if (ref && ROAD_TILES.has(ref.join(","))) roadCols.add(x);
  }
  for (let y = -MARGIN + 1; y < map.height + MARGIN; y++) {
    for (let x = -MARGIN; x < map.width + MARGIN; x++) {
      const outside = x < -1 || y < -1 || x > map.width || y > map.height;
      if (!outside || roadCols.has(x)) continue;
      const h = Math.abs(Math.imul(x * 2654435761 ^ y * 40503, 97531)) % 100;
      if (h >= 6) continue;
      const tree = SCENERY[h % SCENERY.length];
      tree.forEach((ref, i) => addSwayer(ref, x, y - (tree.length - 1 - i)));
    }
  }

  for (const layer of map.layers) {
    for (const [k, ref] of layer) {
      const { x, y } = parseKey(k);
      if (SWAY_SPLIT[ref.join(",")]) addSwayer(ref, x, y);
      else drawTile(ctx, sheets, ref, ...at(x, y));
    }
  }
  swayers.sort((a, b) => a.y - b.y);

  // Water tiles get a second frame for a gentle shimmer.
  const water = [];
  const frames = new Map();
  for (const [k, ref] of terrain) {
    if (ref[0] !== "water") continue;
    const key = ref.join(",");
    if (!frames.has(key)) frames.set(key, waterFrame(sheets, ref));
    water.push({ ...parseKey(k), frame: frames.get(key) });
  }
  return { canvas, swayers, water };
}

/** Soft pixel shadow under the player, so the main character stands out. */
function drawShadow(ctx, x, y) {
  ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
  ctx.fillRect(x + 3, y + 14, 10, 1);
  ctx.fillRect(x + 2, y + 15, 12, 1);
  ctx.fillRect(x + 3, y + 16, 10, 1);
}

/** Smaller ground shadow for a hovering NPC; shrinks as it rises (`lift` 0..3). */
function drawHoverShadow(ctx, x, y, lift) {
  const w = 10 - lift * 2;
  ctx.fillStyle = `rgba(0, 0, 0, ${0.28 - lift * 0.04})`;
  ctx.fillRect(x + 8 - w / 2 + 1, y + 15, w - 2, 1);
  ctx.fillRect(x + 8 - w / 2, y + 16, w, 1);
}

/** Smooth hover height in whole pixels (0 = resting, 3 = highest). */
function hoverLift(time, phase) {
  if (REDUCE_MOTION) return 1;
  return Math.round(1.5 + 1.5 * Math.sin(time / 520 + phase * Math.PI * 2));
}

/**
 * Runs the town: input, movement, camera and drawing.
 * React owns the UI around it and talks to it through the returned API and callbacks.
 */
export function createEngine({ canvas, map, sheets, places, playerSprite, onOpen, onNearChange, onFrame }) {
  const ctx = canvas.getContext("2d");
  const { canvas: mapCanvas, swayers, water } = prerenderMap(map, sheets);
  const playerRef = typeof playerSprite === "string" ? [`file:${playerSprite}`, 0, 0] : ["people", ...playerSprite];
  const resolved = resolvePlaces(map, places);

  const npcAt = new Map(resolved.filter(p => p.kind === "npc").map(p => [`${p.at.x},${p.at.y}`, p]));
  const placeAtTile = new Map();
  for (const p of resolved) for (const t of p.tiles) placeAtTile.set(`${t.x},${t.y}`, p);

  const isBlocked = (x, y) =>
    x < 0 || y < 0 || x >= map.width || y >= map.height || map.solid[y][x] || npcAt.has(`${x},${y}`);

  const player = {
    tile: { ...map.spawn },
    from: { ...map.spawn },
    progress: 1, // 1 = standing still on `tile`
    flip: false,
    path: [],
    pendingOpen: null,
  };

  let scale = 2;
  let camera = { x: 0, y: 0 };
  let paused = true;
  let near = null;
  let hover = null;
  let raf = 0;
  let last = performance.now();
  const held = [];

  // ---------- helpers ----------

  const playerPixel = () => {
    const t = player.progress;
    return {
      x: (player.from.x + (player.tile.x - player.from.x) * t) * TILE,
      y: (player.from.y + (player.tile.y - player.from.y) * t) * TILE,
    };
  };

  const placeNear = () =>
    resolved.find(p => p.standOn.some(t => t.x === player.tile.x && t.y === player.tile.y)) ?? null;

  function open(place) {
    player.path = [];
    player.pendingOpen = null;
    held.length = 0;
    onOpen(place);
  }

  function walkTo(goals, thenOpen = null) {
    const path = findPath(isBlocked, map.width, map.height, player.tile, goals);
    if (!path) return;
    player.path = path;
    player.pendingOpen = thenOpen;
    if (path.length === 0 && player.progress >= 1 && thenOpen) open(thenOpen);
  }

  function tryStep(dx, dy) {
    if (dx) player.flip = dx < 0;
    const nx = player.tile.x + dx;
    const ny = player.tile.y + dy;
    if (isBlocked(nx, ny)) return false;
    player.from = { ...player.tile };
    player.tile = { x: nx, y: ny };
    player.progress = 0;
    return true;
  }

  // ---------- loop ----------

  function update(dt) {
    if (player.progress < 1) {
      player.progress = Math.min(1, player.progress + dt / STEP_SECONDS);
      if (player.progress < 1) return;
      if (player.path.length === 0 && player.pendingOpen) {
        open(player.pendingOpen);
        return;
      }
    }
    if (paused) return;

    if (player.path.length) {
      const next = player.path.shift();
      if (!tryStep(next.x - player.tile.x, next.y - player.tile.y)) player.path = [];
    } else if (held.length) {
      const [dx, dy] = KEY_DIRS[held[held.length - 1]];
      tryStep(dx, dy);
    }
  }

  function updateCamera() {
    const viewW = canvas.width;
    const viewH = canvas.height;
    const mapW = map.width * TILE;
    const mapH = map.height * TILE;
    const p = playerPixel();
    // `pad` is screen space at the top covered by the menu; the map is laid
    // out in the area below it, but may still scroll underneath.
    const axis = (view, size, center, pad = 0) => {
      const avail = view - pad;
      if (size <= avail) return -pad - Math.round((avail - size) / 2);
      return Math.round(Math.min(Math.max(center - pad - avail / 2, -pad), size - view));
    };
    const pad = Math.ceil(HUD_CSS_PX / scale);
    camera = { x: axis(viewW, mapW, p.x + TILE / 2), y: axis(viewH, mapH, p.y + TILE / 2, pad) };
  }

  function draw(time) {
    ctx.fillStyle = GRASS;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(mapCanvas, -camera.x - MARGIN * TILE, -camera.y - MARGIN * TILE);

    // Ambient animation: water ripples across the lake, trees sway.
    const inView = (x, y) =>
      x * TILE - camera.x > -TILE * 2 && x * TILE - camera.x < canvas.width + TILE &&
      y * TILE - camera.y > -TILE * 2 && y * TILE - camera.y < canvas.height + TILE;
    if (!REDUCE_MOTION) {
      for (const w of water) {
        if (!inView(w.x, w.y)) continue;
        if (Math.floor(time / 700 + w.x * 0.45 + w.y * 0.3) % 2) {
          ctx.drawImage(w.frame, w.x * TILE - camera.x, w.y * TILE - camera.y);
        }
      }
    }
    for (const t of swayers) {
      if (!inView(t.x, t.y)) continue;
      const dx = swayOffset(time, t.phase, 1100, 0.55);
      drawTileSway(ctx, sheets, t.ref, t.x * TILE - camera.x, t.y * TILE - camera.y, t.split, dx);
    }

    // Characters, back to front.
    const p = playerPixel();
    const walking = player.progress < 1;
    const bob = walking && player.progress < 0.5 ? -1 : 0;
    const sprites = [
      ...[...npcAt.values()].map(n => ({
        ref: n.spriteImage ? [`file:${n.spriteImage}`, 0, 0] : ["people", ...n.sprite],
        x: n.at.x * TILE,
        y: n.at.y * TILE,
        flip: false,
        ...(n.float
          ? { lift: hoverLift(time, hash(n.at.x, n.at.y)), sway: 0 }
          : { sway: swayOffset(time, hash(n.at.x, n.at.y), 700, 0.8) }),
      })),
      {
        ref: playerRef,
        x: p.x,
        y: p.y + bob,
        flip: player.flip,
        shadow: true,
        sway: walking || player.path.length ? 0 : swayOffset(time, 0.37, 700, 0.8),
      },
    ].sort((a, b) => a.y - b.y);
    for (const s of sprites) {
      const sx = Math.round(s.x - camera.x);
      const sy = Math.round(s.y - camera.y);
      if (s.shadow) drawShadow(ctx, sx, Math.round(p.y - camera.y));
      if (s.lift !== undefined) {
        // Floating: shadow stays on the ground, the sprite rides above it.
        drawHoverShadow(ctx, sx, sy, s.lift);
        drawTile(ctx, sheets, s.ref, sx, sy - 2 - s.lift, s.flip);
        continue;
      }
      drawTileSway(ctx, sheets, s.ref, sx, sy, PERSON_SPLIT, s.sway, s.flip);
    }

    // Highlight what you can talk to, and what the mouse is over.
    if (near && !walking) {
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time / 180);
      drawTile(ctx, sheets, BRACKET, near.focus.x * TILE - camera.x, near.focus.y * TILE - camera.y);
      ctx.globalAlpha = 1;
    }
    if (hover) {
      ctx.globalAlpha = 0.5;
      drawTile(ctx, sheets, BRACKET, hover.x * TILE - camera.x, hover.y * TILE - camera.y);
      ctx.globalAlpha = 1;
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);

    const nowNear = player.progress >= 1 ? placeNear() : null;
    if (nowNear !== near) {
      near = nowNear;
      onNearChange(near);
    }

    updateCamera();
    draw(now);
    onFrame?.({ camera, scale, places: resolved, near });
    raf = requestAnimationFrame(frame);
  }

  // ---------- input ----------

  // The canvas is drawn at 1 pixel per art pixel and blown up by an integer
  // `scale` in CSS, so every art pixel is the same size on screen.
  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    scale = pickScale(rect.width, rect.height);
    canvas.width = Math.ceil(rect.width / scale);
    canvas.height = Math.ceil(rect.height / scale);
    canvas.style.width = `${canvas.width * scale}px`;
    canvas.style.height = `${canvas.height * scale}px`;
    ctx.imageSmoothingEnabled = false;
  }

  function eventTile(e) {
    const rect = canvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * canvas.width + camera.x;
    const py = ((e.clientY - rect.top) / rect.height) * canvas.height + camera.y;
    return { x: Math.floor(px / TILE), y: Math.floor(py / TILE) };
  }

  const inMap = t => t.x >= 0 && t.y >= 0 && t.x < map.width && t.y < map.height;

  function onKeyDown(e) {
    if (paused) return;
    if (KEY_DIRS[e.key]) {
      e.preventDefault();
      player.path = [];
      player.pendingOpen = null;
      if (!held.includes(e.key)) held.push(e.key);
    } else if (INTERACT_KEYS.has(e.key) && near) {
      e.preventDefault();
      open(near);
    }
  }

  function onKeyUp(e) {
    const i = held.indexOf(e.key);
    if (i !== -1) held.splice(i, 1);
  }

  function onPointerDown(e) {
    if (paused) return;
    const t = eventTile(e);
    if (!inMap(t)) return;
    const place = placeAtTile.get(`${t.x},${t.y}`);
    if (place) walkTo(place.standOn, place);
    else if (!isBlocked(t.x, t.y)) walkTo([t]);
  }

  function onPointerMove(e) {
    const t = eventTile(e);
    const place = inMap(t) ? placeAtTile.get(`${t.x},${t.y}`) : null;
    hover = paused || !inMap(t) ? null : place ? place.focus : isBlocked(t.x, t.y) ? null : t;
    canvas.style.cursor = place && !paused ? "pointer" : "default";
  }

  function onPointerLeave() {
    hover = null;
  }

  function onBlur() {
    held.length = 0;
  }

  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerleave", onPointerLeave);
  raf = requestAnimationFrame(frame);

  return {
    /** While paused (title screen, dialog open) input is ignored. */
    setPaused(value) {
      paused = value;
      held.length = 0;
      if (value) hover = null;
    },
    /** Walks to a place and opens it on arrival. */
    travelTo(id) {
      const place = resolved.find(p => p.id === id);
      if (place) walkTo(place.standOn, place);
    },
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    },
  };
}

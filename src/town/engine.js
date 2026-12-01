import { findPath } from "./pathfind";
import { drawTile, TILE } from "./sheets";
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
        anchor: { x: (x + 0.5) * TILE, y: y * TILE - 2 },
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

function prerenderMap(map, sheets) {
  const canvas = document.createElement("canvas");
  canvas.width = map.width * TILE;
  canvas.height = map.height * TILE;
  const ctx = canvas.getContext("2d");
  for (const layer of map.layers) {
    for (const [k, ref] of layer) {
      const { x, y } = parseKey(k);
      drawTile(ctx, sheets, ref, x * TILE, y * TILE);
    }
  }
  return canvas;
}

/**
 * Runs the town: input, movement, camera and drawing.
 * React owns the UI around it and talks to it through the returned API and callbacks.
 */
export function createEngine({ canvas, map, sheets, places, playerSprite, onOpen, onNearChange, onFrame }) {
  const ctx = canvas.getContext("2d");
  const mapCanvas = prerenderMap(map, sheets);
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
    ctx.drawImage(mapCanvas, -camera.x, -camera.y);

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
      })),
      { ref: ["people", ...playerSprite], x: p.x, y: p.y + bob, flip: player.flip },
    ].sort((a, b) => a.y - b.y);
    for (const s of sprites) drawTile(ctx, sheets, s.ref, Math.round(s.x - camera.x), Math.round(s.y - camera.y), s.flip);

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

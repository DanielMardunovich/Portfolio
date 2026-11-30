import { MOUSE_TILES, TILE_BY_ID, TILE_SIZE } from "./tiles";

const CURSOR_SPRITE = MOUSE_TILES.find(t => t.id === "mousecursor");
const SELECTION_SPRITE = MOUSE_TILES.find(t => t.id === "tilesquare");

/** Draws one TILE_SIZE sprite from a sheet at map position (x, y), relative to the camera. */
function drawSprite(ctx, image, sprite, x, y, cam, view) {
  const vx = x - cam.x;
  const vy = y - cam.y;
  if (vx < 0 || vy < 0 || vx >= view.tilesX || vy >= view.tilesY) return;

  ctx.drawImage(
    image,
    sprite.sx * TILE_SIZE,
    sprite.sy * TILE_SIZE,
    TILE_SIZE,
    TILE_SIZE,
    vx * TILE_SIZE,
    vy * TILE_SIZE,
    TILE_SIZE,
    TILE_SIZE
  );
}

function drawTiles(ctx, tileset, map, cam, view) {
  for (let y = 0; y < view.tilesY; y++) {
    for (let x = 0; x < view.tilesX; x++) {
      const tile = TILE_BY_ID[map[cam.y + y]?.[cam.x + x]];
      if (tile) drawSprite(ctx, tileset, tile, cam.x + x, cam.y + y, cam, view);
    }
  }
}

function drawUnits(ctx, unitSheet, units, cam, view) {
  for (const u of units) {
    if (u.sprite) drawSprite(ctx, unitSheet, u.sprite, u.x, u.y, cam, view);
  }
}

function drawGrid(ctx, view) {
  const w = view.tilesX * TILE_SIZE;
  const h = view.tilesY * TILE_SIZE;

  ctx.save();
  ctx.strokeStyle = "rgba(0,0,0,0.15)";
  for (let x = 0; x <= view.tilesX; x++) {
    ctx.beginPath();
    ctx.moveTo(x * TILE_SIZE + 0.5, 0);
    ctx.lineTo(x * TILE_SIZE + 0.5, h);
    ctx.stroke();
  }
  for (let y = 0; y <= view.tilesY; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * TILE_SIZE + 0.5);
    ctx.lineTo(w, y * TILE_SIZE + 0.5);
    ctx.stroke();
  }
  ctx.restore();
}

/** Renders a full frame: terrain, units, selection, cursor, grid. */
export function drawFrame(ctx, { images, map, units, cursor, selected, cam, view }) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  drawTiles(ctx, images.tileset, map, cam, view);
  drawUnits(ctx, images.units, units, cam, view);

  if (selected) drawSprite(ctx, images.tileset, SELECTION_SPRITE, selected.x, selected.y, cam, view);
  drawSprite(ctx, images.tileset, CURSOR_SPRITE, cursor.x, cursor.y, cam, view);

  drawGrid(ctx, view);
}

/** Converts a mouse event to map tile coordinates, accounting for CSS scaling. */
export function screenToTile(e, canvas, cam) {
  const rect = canvas.getBoundingClientRect();
  const px = (e.clientX - rect.left) * (canvas.width / rect.width);
  const py = (e.clientY - rect.top) * (canvas.height / rect.height);

  return {
    x: Math.floor(px / TILE_SIZE) + cam.x,
    y: Math.floor(py / TILE_SIZE) + cam.y,
  };
}

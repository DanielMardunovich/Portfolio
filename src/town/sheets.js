// Sprite sheets. All are 16px tiles with a 1px gap between them.
export const TILE = 16;
const STRIDE = TILE + 1;

const SHEET_FILES = {
  village: "TileMap/fantasyVillage.png",
  water: "TileMap/waterNStuff.png",
  people: "Units/peopleNShiz.png",
};

export const asset = path => `${import.meta.env.BASE_URL}${path}`;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

export async function loadSheets() {
  const entries = await Promise.all(
    Object.entries(SHEET_FILES).map(async ([name, file]) => [name, await loadImage(asset(file))])
  );
  return Object.fromEntries(entries);
}

/**
 * Draws one tile. `ref` is [sheetName, column, row].
 * `flip` mirrors it horizontally (used for walking left).
 */
export function drawTile(ctx, sheets, ref, x, y, flip = false) {
  const [sheet, c, r] = ref;
  const img = sheets[sheet];
  if (!flip) {
    ctx.drawImage(img, c * STRIDE, r * STRIDE, TILE, TILE, x, y, TILE, TILE);
    return;
  }
  ctx.save();
  ctx.translate(x + TILE, y);
  ctx.scale(-1, 1);
  ctx.drawImage(img, c * STRIDE, r * STRIDE, TILE, TILE, 0, 0, TILE, TILE);
  ctx.restore();
}

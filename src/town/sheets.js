// Sprite sheets. All are 16px tiles with a 1px gap between them.
export const TILE = 16;
const STRIDE = TILE + 1;

const SHEET_FILES = {
  village: "TileMap/fantasyVillage.png",
  water: "TileMap/waterNStuff.png",
  people: "Units/peopleNShiz.png",
  // Custom branded buildings (3×3, Town Hall 5×5) in the Tiny Town style.
  coffee: "TileMap/coffeeShop.png",
  github: "TileMap/githubHouse.png",
  itch: "TileMap/itchHouse.png",
  instagram: "TileMap/instagramHouse.png",
  post: "TileMap/postOffice.png",
  linkedin: "TileMap/linkedinHouse.png",
  hall: "TileMap/townHall.png",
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

/** Loads the sheets plus any standalone 16×16 images, keyed as "file:<path>". */
export async function loadSheets(extraFiles = []) {
  const files = { ...SHEET_FILES };
  for (const file of extraFiles) files[`file:${file}`] = file;
  const entries = await Promise.all(
    Object.entries(files).map(async ([name, file]) => [name, await loadImage(asset(file))])
  );
  return Object.fromEntries(entries);
}

/**
 * Draws one tile. `ref` is [sheetName, column, row].
 * `flip` mirrors it horizontally (used for walking left).
 */
function drawRows(ctx, img, c, r, row0, rows, x, y, flip) {
  if (!flip) {
    ctx.drawImage(img, c * STRIDE, r * STRIDE + row0, TILE, rows, x, y + row0, TILE, rows);
    return;
  }
  ctx.save();
  ctx.translate(x + TILE, y);
  ctx.scale(-1, 1);
  ctx.drawImage(img, c * STRIDE, r * STRIDE + row0, TILE, rows, 0, row0, TILE, rows);
  ctx.restore();
}

/**
 * Draws a tile with its top `split` rows shifted `dx` pixels sideways and the
 * rest in place (tree tops swaying over a fixed trunk, people swaying over
 * planted feet).
 */
export function drawTileSway(ctx, sheets, ref, x, y, split, dx, flip = false) {
  const [sheet, c, r] = ref;
  const img = sheets[sheet];
  if (!img) return;
  if (!dx) {
    drawTile(ctx, sheets, ref, x, y, flip);
    return;
  }
  if (split > 0) drawRows(ctx, img, c, r, 0, split, x + dx, y, flip);
  if (split < TILE) drawRows(ctx, img, c, r, split, TILE - split, x, y, flip);
}

export function drawTile(ctx, sheets, ref, x, y, flip = false) {
  const [sheet, c, r] = ref;
  const img = sheets[sheet];
  if (!img) return;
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

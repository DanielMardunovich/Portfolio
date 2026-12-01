// The hand-built town. Coordinates are in tiles; (0,0) is top-left.
//
// Layers are drawn in order: ground → terrain (lake, plaza, paths) → objects.
// Anything on the objects layer and all water is solid, except for tiles
// listed in WALKABLE_OBJECTS (garden plants).

export const TOWN_W = 30;
export const TOWN_H = 18;

const v = (c, r) => ["village", c, r];

/** Rows of tile refs for a whole custom building sheet (`cols`×`rows` tiles). */
const sheetBuilding = (sheet, cols = 3, rows = 3) =>
  Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => [sheet, c, r]));
const w = (c, r) => ["water", c, r];

// Deterministic PRNG so the grass pattern is the same on every visit.
function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const key = (x, y) => `${x},${y}`;

function createLayer() {
  return new Map();
}

/** 9-slice fill: `base` is the sheet position of the top-left corner piece. */
function nineSlice(layer, x0, y0, width, height, make, [bc, br]) {
  for (let x = x0; x < x0 + width; x++) {
    for (let y = y0; y < y0 + height; y++) {
      const cx = x === x0 ? 0 : x === x0 + width - 1 ? 2 : 1;
      const cy = y === y0 ? 0 : y === y0 + height - 1 ? 2 : 1;
      layer.set(key(x, y), make(bc + cx, br + cy));
    }
  }
}

function stamp(layer, x, y, rows) {
  rows.forEach((row, j) =>
    row.forEach((ref, i) => {
      if (ref) layer.set(key(x + i, y + j), ref);
    })
  );
}

// 3×3 houses. Door is bottom-middle.
const HOUSE_STYLES = {
  // Custom buildings with brand-coloured roofs and roof signs.
  coffee: sheetBuilding("coffee"),
  github: sheetBuilding("github"),
  itch: sheetBuilding("itch"),
  instagram: sheetBuilding("instagram"),
  post: sheetBuilding("post"),
  linkedin: sheetBuilding("linkedin"),
  red: [
    [v(4, 4), v(5, 4), v(6, 4)],
    [v(4, 5), v(5, 5), v(6, 5)],
    [v(4, 7), v(5, 7), v(4, 7)],
  ],
  gray: [
    [v(0, 4), v(1, 4), v(2, 4)],
    [v(0, 5), v(1, 5), v(2, 5)],
    [v(0, 7), v(1, 7), v(0, 7)],
  ],
  grayGable: [
    [v(0, 4), v(3, 4), v(2, 4)],
    [v(0, 5), v(3, 5), v(2, 5)],
    [v(0, 7), v(1, 7), v(0, 7)],
  ],
  redGable: [
    [v(4, 4), v(7, 4), v(6, 4)],
    [v(4, 5), v(7, 5), v(6, 5)],
    [v(4, 7), v(5, 7), v(4, 7)],
  ],
};


// Tall trees are two tiles: [top, trunk]; bushes are one. (The sheet's
// small one-tile trees look cut off next to the tall ones, so they're unused.)
const TREES = [
  [v(4, 0), v(4, 1)], // tall green
  [v(5, 0)], // bush
  [v(3, 0), v(3, 1)], // tall orange
  [v(4, 0), v(4, 1)], // tall green
];
const BUSH = [v(5, 0)];
const TREE_SPOTS = [
  [0, 0], [8, 0], [7, 7], [9, 8], [8, 10], [1, 8], [3, 9], [9, 16], [8, 17],
  [22, 0], [25, 2], [28, 1], [23, 7], [27, 6], [21, 11], [24, 12], [28, 10],
  [22, 16], [26, 15], [29, 17], [20, 17], [29, 5],
];

const ROAD_X = 13; // left edge of the 4-tile main street
const STONES = v(7, 3);
const PLANT = v(5, 1);
const MUSHROOM = v(5, 2);

export function buildTown() {
  const rand = mulberry32(3);
  const ground = createLayer();
  const terrain = createLayer();
  const objects = createLayer();
  const walkableObjects = new Set();

  // Grass with a sprinkle of tufts and flowers.
  for (let x = 0; x < TOWN_W; x++) {
    for (let y = 0; y < TOWN_H; y++) {
      const r = rand();
      ground.set(key(x, y), r < 0.7 ? v(0, 0) : r < 0.93 ? v(1, 0) : v(2, 0));
    }
  }

  // Lake (water sheet), bottom-left.
  nineSlice(terrain, 0, 11, 7, 7, w, [0, 1]);

  // Main street: runs off the map at the top and bottom.
  for (let y = 0; y < TOWN_H; y++) {
    terrain.set(key(ROAD_X, y), v(0, 2));
    terrain.set(key(ROAD_X + 1, y), v(1, 2));
    terrain.set(key(ROAD_X + 2, y), v(1, 2));
    terrain.set(key(ROAD_X + 3, y), v(2, 2));
  }

  // Buildings line both sides of the street. Slot ids are what
  // `building:` in places.js refers to.
  const buildings = [];
  // `labelAbove`: put the name label above the building instead of on the
  // roof (for buildings with a roof sign the label would cover).
  const addBuilding = (id, x, y, rows, doorDx, { labelAbove = false } = {}) => {
    stamp(objects, x, y, rows);
    const height = rows.length;
    const door = { x: x + doorDx, y: y + height - 1 };
    buildings.push({ id, x, y, w: rows[0].length, h: height, door, labelAbove });

    // Stepping stones from the doorstep to the street.
    const step = door.y + 1;
    const [from, to] = door.x < ROAD_X ? [door.x, ROAD_X - 1] : [ROAD_X + 4, door.x];
    for (let sx = from; sx <= to; sx++) terrain.set(key(sx, step), STONES);
  };
  const WEST = ROAD_X - 3; // houses flush against the street
  const EAST = ROAD_X + 4;
  // Each slot has the look of the place assigned to it in places.js.
  // Labels go above these buildings so they don't cover the roof signs.
  const above = { labelAbove: true };
  addBuilding("west-1", WEST, 1, HOUSE_STYLES.coffee, 1, above); // Coffee Shop
  addBuilding("west-2", WEST, 5, HOUSE_STYLES.github, 1, above); // GitHub
  addBuilding("west-3", WEST, 9, HOUSE_STYLES.itch, 1, above); // itch.io
  addBuilding("west-4", WEST, 13, HOUSE_STYLES.instagram, 1, above); // Instagram
  addBuilding("east-hall", EAST, 1, sheetBuilding("hall", 5, 5), 1, above); // Town Hall (CV)
  addBuilding("east-2", EAST, 8, HOUSE_STYLES.post, 1, above); // Post Office
  addBuilding("east-3", EAST, 13, HOUSE_STYLES.linkedin, 1, above); // LinkedIn

  // Fenced garden, open at the bottom middle. Uses the sheet's corner and
  // side pieces so the rails join up.
  const FENCE = {
    tl: v(8, 3), tr: v(10, 3), bl: v(8, 5), br: v(10, 5),
    h: v(9, 6), left: v(8, 4), right: v(10, 4),
    endL: v(10, 6), endR: v(8, 6), // rail ends either side of the gate
  };
  const [gx0, gy0, gx1, gy1] = [0, 1, 7, 6];
  for (let x = gx0 + 1; x < gx1; x++) {
    objects.set(key(x, gy0), FENCE.h);
    if (x !== 3 && x !== 4) objects.set(key(x, gy1), FENCE.h);
  }
  objects.set(key(2, gy1), FENCE.endL);
  objects.set(key(5, gy1), FENCE.endR);
  for (let y = gy0 + 1; y < gy1; y++) {
    objects.set(key(gx0, y), FENCE.left);
    objects.set(key(gx1, y), FENCE.right);
  }
  objects.set(key(gx0, gy0), FENCE.tl);
  objects.set(key(gx1, gy0), FENCE.tr);
  objects.set(key(gx0, gy1), FENCE.bl);
  objects.set(key(gx1, gy1), FENCE.br);
  for (const [x, y] of [[2, 3], [4, 3], [5, 4], [2, 4]]) {
    objects.set(key(x, y), PLANT);
    walkableObjects.add(key(x, y));
  }
  objects.set(key(3, 2), MUSHROOM);
  walkableObjects.add(key(3, 2));

  // `[x, y]` is the trunk tile; a tall tree's top goes on the tile above
  // (walkable, drawn under characters). No room above → bush.
  const isFree = (x, y) => y >= 0 && !objects.has(key(x, y)) && !terrain.has(key(x, y));
  TREE_SPOTS.forEach(([x, y], i) => {
    if (!isFree(x, y)) return;
    let tree = TREES[i % TREES.length];
    if (tree.length === 2 && !isFree(x, y - 1)) tree = BUSH;
    if (tree.length === 2) {
      objects.set(key(x, y - 1), tree[0]);
      walkableObjects.add(key(x, y - 1));
    }
    objects.set(key(x, y), tree[tree.length - 1]);
  });

  // Props around town.
  objects.set(key(ROAD_X - 1, 17), v(11, 6)); // signpost at the south entrance
  objects.set(key(24, 8), v(8, 7)); // well roof (the well is two tiles)
  objects.set(key(24, 9), v(8, 8)); // well
  objects.set(key(23, 4), v(11, 7)); // archery target
  objects.set(key(27, 13), v(10, 7)); // beehive

  // Collision grid.
  const solid = Array.from({ length: TOWN_H }, (_, y) =>
    Array.from({ length: TOWN_W }, (_, x) => {
      const k = key(x, y);
      const t = terrain.get(k);
      if (t && t[0] === "water") return true;
      return objects.has(k) && !walkableObjects.has(k);
    })
  );

  return {
    width: TOWN_W,
    height: TOWN_H,
    layers: [ground, terrain, objects],
    solid,
    buildings,
    spawn: { x: ROAD_X + 1, y: TOWN_H - 1 },
  };
}

export function parseKey(k) {
  const [x, y] = k.split(",").map(Number);
  return { x, y };
}

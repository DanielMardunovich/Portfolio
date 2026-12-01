// The hand-built town. Coordinates are in tiles; (0,0) is top-left.
//
// Layers are drawn in order: ground → terrain (lake, plaza, paths) → objects.
// Anything on the objects layer and all water is solid, except for tiles
// listed in WALKABLE_OBJECTS (garden plants).

export const TOWN_W = 30;
export const TOWN_H = 18;

const v = (c, r) => ["village", c, r];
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

const TOWN_HALL = [
  [v(0, 8), v(1, 8), v(1, 8), v(1, 8), v(2, 8)],
  [v(0, 9), v(1, 9), v(1, 9), v(1, 9), v(2, 9)],
  [v(3, 8), v(4, 8), v(4, 8), v(4, 8), v(6, 8)],
  [v(6, 10), v(3, 9), v(4, 9), v(5, 10), v(6, 10)],
  [v(6, 10), v(3, 10), v(4, 10), v(6, 10), v(6, 10)],
];

const TREES = [v(4, 1), v(5, 0), v(3, 0), v(4, 2)];
const TREE_SPOTS = [
  [0, 0], [8, 0], [9, 1], [10, 1], [12, 2], [17, 1], [19, 2], [21, 1],
  [1, 8], [3, 9], [7, 9], [29, 8], [26, 10], [23, 12], [28, 12],
  [27, 15], [10, 16], [8, 15],
];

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

  // Lake (water sheet) and the dirt plaza.
  nineSlice(terrain, 0, 11, 7, 7, w, [0, 1]);
  nineSlice(terrain, 9, 8, 13, 6, v, [0, 1]);

  // Road south out of the plaza, joined with inner-corner tiles.
  terrain.set(key(13, 13), v(5, 3));
  terrain.set(key(16, 13), v(6, 3));
  for (let y = 13; y < TOWN_H; y++) {
    terrain.set(key(14, y), v(1, 2));
    terrain.set(key(15, y), v(1, 2));
    if (y > 13) {
      terrain.set(key(13, y), v(0, 2));
      terrain.set(key(16, y), v(2, 2));
    }
  }

  // Buildings. Each has an id that content entries refer to.
  const buildings = [];
  const addBuilding = (id, x, y, rows, doorDx) => {
    stamp(objects, x, y, rows);
    const height = rows.length;
    buildings.push({
      id,
      x,
      y,
      w: rows[0].length,
      h: height,
      door: { x: x + doorDx, y: y + height - 1 },
    });
  };
  addBuilding("coffee", 9, 5, HOUSE_STYLES.red, 1);
  addBuilding("house-2", 13, 5, HOUSE_STYLES.grayGable, 1);
  addBuilding("house-3", 17, 5, HOUSE_STYLES.gray, 1);
  addBuilding("post-office", 21, 5, HOUSE_STYLES.redGable, 1);
  addBuilding("town-hall", 24, 1, TOWN_HALL, 1);
  // Two houses beside the road into town.
  addBuilding("road-1", 18, 14, HOUSE_STYLES.red, 1);
  addBuilding("road-2", 22, 14, HOUSE_STYLES.grayGable, 1);

  // Fenced garden, open at the bottom middle.
  for (let x = 1; x < 7; x++) {
    objects.set(key(x, 1), v(9, 6));
    if (x !== 3 && x !== 4) objects.set(key(x, 6), v(9, 6));
  }
  for (let y = 2; y < 6; y++) {
    objects.set(key(0, y), v(11, 4));
    objects.set(key(7, y), v(11, 4));
  }
  objects.set(key(0, 1), v(8, 6));
  objects.set(key(7, 1), v(10, 6));
  objects.set(key(0, 6), v(8, 6));
  objects.set(key(7, 6), v(10, 6));
  for (const [x, y] of [[2, 3], [4, 3], [5, 4], [2, 4]]) {
    objects.set(key(x, y), PLANT);
    walkableObjects.add(key(x, y));
  }
  objects.set(key(3, 2), MUSHROOM);
  walkableObjects.add(key(3, 2));

  TREE_SPOTS.forEach(([x, y], i) => {
    if (!objects.has(key(x, y))) objects.set(key(x, y), TREES[i % TREES.length]);
  });

  // Plaza props.
  objects.set(key(11, 9), v(11, 6)); // signpost
  objects.set(key(19, 9), v(8, 8)); // well
  objects.set(key(12, 12), v(11, 7)); // archery target
  objects.set(key(20, 12), v(10, 7)); // beehive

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
    spawn: { x: 14, y: 16 },
  };
}

export function parseKey(k) {
  const [x, y] = k.split(",").map(Number);
  return { x, y };
}

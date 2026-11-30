const DIRS = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];

/**
 * Breadth-first search on a 4-connected grid.
 * Returns the steps (excluding `start`) to the nearest tile in `goals`, or null.
 */
export function findPath(isBlocked, width, height, start, goals) {
  const goalSet = new Set(goals.map(g => `${g.x},${g.y}`));
  const startKey = `${start.x},${start.y}`;
  if (goalSet.has(startKey)) return [];

  const cameFrom = new Map([[startKey, null]]);
  const queue = [start];

  for (let i = 0; i < queue.length; i++) {
    const cur = queue[i];
    for (const [dx, dy] of DIRS) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      const k = `${nx},${ny}`;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      if (cameFrom.has(k) || isBlocked(nx, ny)) continue;

      cameFrom.set(k, cur);
      const next = { x: nx, y: ny };
      if (goalSet.has(k)) {
        const path = [next];
        for (let p = cur; p && `${p.x},${p.y}` !== startKey; p = cameFrom.get(`${p.x},${p.y}`)) {
          path.unshift(p);
        }
        return path;
      }
      queue.push(next);
    }
  }
  return null;
}

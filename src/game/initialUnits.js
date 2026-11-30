import { createUnit, FACTION, UNIT_SPRITES } from "./units";

// Starting positions for the units placed on the map once it has generated.
export function createInitialUnits() {
  return {
    friendly: [
      createUnit({ id: "p1", faction: FACTION.FRIENDLY, sprite: UNIT_SPRITES.FRIENDLY_SOLDIER, x: 8, y: 10 }),
      createUnit({ id: "p2", faction: FACTION.FRIENDLY, sprite: UNIT_SPRITES.FRIENDLY_ARCHER, x: 9, y: 10 }),
    ],
    enemy: [
      createUnit({ id: "e1", faction: FACTION.ENEMY, sprite: UNIT_SPRITES.ENEMY_SOLDIER, x: 20, y: 10 }),
      createUnit({ id: "e2", faction: FACTION.ENEMY, sprite: UNIT_SPRITES.ENEMY_ARCHER, x: 22, y: 12 }),
    ],
  };
}

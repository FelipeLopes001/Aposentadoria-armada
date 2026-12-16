export const TILE_SIZE = 32;
export const WORLD_WIDTH = 52;
export const WORLD_HEIGHT = 36;

export const FARM = {
  left: 5,
  right: 47,
  top: 5,
  bottom: 30,
  gateLeft: 24,
  gateRight: 28
} as const;

export const CABIN = {
  left: 10,
  right: 19,
  top: 9,
  bottom: 17,
  doorX: 14.5,
  doorY: 17
} as const;

export const TREE_POSITIONS: ReadonlyArray<readonly [number, number, 'tree' | 'pine' | 'apple-tree']> = [
  [8, 7, 'tree'], [21, 7, 'pine'], [43, 8, 'apple-tree'],
  [44, 26, 'tree'], [8, 27, 'pine'], [40, 28, 'tree']
];

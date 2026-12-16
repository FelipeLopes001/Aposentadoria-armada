import type { Facing } from '../save/GameState';

export const VISUAL_DIRECTIONS = [
  's', 'se', 'e', 'ne', 'n', 'nw', 'w', 'sw'
] as const;

export type VisualDirection = typeof VISUAL_DIRECTIONS[number];
export type PlayerAnimationState = 'idle' | 'walk';

export interface MovementIntent {
  x: number;
  y: number;
}

export interface NormalizedMovementIntent {
  x: number;
  y: number;
}

export interface PlayerMotion {
  intent: NormalizedMovementIntent;
  visualDirection: VisualDirection;
  persistedFacing: Facing;
  animation: PlayerAnimationState;
}

const MOVEMENT_EPSILON = 0.0001;

/**
 * Normalizes a movement vector so diagonal input has the same total magnitude
 * as cardinal input. Invalid values and a zero vector produce no movement.
 */
export function normalizeMovementIntent(intent: MovementIntent): NormalizedMovementIntent {
  if (!Number.isFinite(intent.x) || !Number.isFinite(intent.y)) {
    return { x: 0, y: 0 };
  }

  const magnitude = Math.hypot(intent.x, intent.y);
  if (magnitude <= MOVEMENT_EPSILON) return { x: 0, y: 0 };

  if (magnitude <= 1) return { x: intent.x, y: intent.y };
  return { x: intent.x / magnitude, y: intent.y / magnitude };
}

/**
 * Converts Phaser-style screen coordinates (positive x right, positive y down)
 * into one of the eight authored SpriteKiln directions.
 */
export function resolveVisualDirection(
  intent: NormalizedMovementIntent,
  previous: VisualDirection
): VisualDirection {
  if (Math.hypot(intent.x, intent.y) <= MOVEMENT_EPSILON) return previous;

  const angle = Math.atan2(intent.y, intent.x);
  const octant = Math.round(angle / (Math.PI / 4));
  const clockwiseFromEast = ((octant % 8) + 8) % 8;
  const directions: readonly VisualDirection[] = [
    'e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne'
  ];
  return directions[clockwiseFromEast];
}

/**
 * Keeps the existing four-way save contract. Diagonal visuals are projected
 * onto the dominant cardinal axis; exact diagonal ties resolve vertically.
 */
export function resolvePersistedFacing(
  intent: NormalizedMovementIntent,
  previous: Facing
): Facing {
  if (Math.hypot(intent.x, intent.y) <= MOVEMENT_EPSILON) return previous;
  if (Math.abs(intent.x) > Math.abs(intent.y)) {
    return intent.x < 0 ? 'left' : 'right';
  }
  return intent.y < 0 ? 'up' : 'down';
}

export function resolvePlayerMotion(
  rawIntent: MovementIntent,
  previousDirection: VisualDirection,
  previousFacing: Facing
): PlayerMotion {
  const intent = normalizeMovementIntent(rawIntent);
  const moving = Math.hypot(intent.x, intent.y) > MOVEMENT_EPSILON;

  return {
    intent,
    visualDirection: resolveVisualDirection(intent, previousDirection),
    persistedFacing: resolvePersistedFacing(intent, previousFacing),
    animation: moving ? 'walk' : 'idle'
  };
}

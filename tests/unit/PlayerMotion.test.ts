import { describe, expect, it } from 'vitest';
import {
  normalizeMovementIntent,
  resolvePersistedFacing,
  resolvePlayerMotion,
  resolveVisualDirection
} from '../../src/domain/player/PlayerMotion';

describe('PlayerMotion', () => {
  it('keeps cardinal vectors unchanged when their magnitude is at most one', () => {
    expect(normalizeMovementIntent({ x: 1, y: 0 })).toEqual({ x: 1, y: 0 });
    expect(normalizeMovementIntent({ x: 0, y: -1 })).toEqual({ x: 0, y: -1 });
    expect(normalizeMovementIntent({ x: 0.5, y: 0 })).toEqual({ x: 0.5, y: 0 });
  });

  it('normalizes diagonal and oversized vectors to unit magnitude', () => {
    const diagonal = normalizeMovementIntent({ x: 1, y: 1 });
    expect(Math.hypot(diagonal.x, diagonal.y)).toBeCloseTo(1);
    expect(diagonal.x).toBeCloseTo(Math.SQRT1_2);
    expect(diagonal.y).toBeCloseTo(Math.SQRT1_2);

    const oversized = normalizeMovementIntent({ x: 4, y: 0 });
    expect(oversized).toEqual({ x: 1, y: 0 });
  });

  it('turns invalid and zero vectors into no movement', () => {
    expect(normalizeMovementIntent({ x: 0, y: 0 })).toEqual({ x: 0, y: 0 });
    expect(normalizeMovementIntent({ x: Number.NaN, y: 1 })).toEqual({ x: 0, y: 0 });
    expect(normalizeMovementIntent({ x: Number.POSITIVE_INFINITY, y: 0 })).toEqual({ x: 0, y: 0 });
  });

  it('maps all eight movement sectors to the SpriteKiln direction names', () => {
    const previous = 's' as const;
    const cases = [
      [{ x: 0, y: 1 }, 's'],
      [{ x: 1, y: 1 }, 'se'],
      [{ x: 1, y: 0 }, 'e'],
      [{ x: 1, y: -1 }, 'ne'],
      [{ x: 0, y: -1 }, 'n'],
      [{ x: -1, y: -1 }, 'nw'],
      [{ x: -1, y: 0 }, 'w'],
      [{ x: -1, y: 1 }, 'sw']
    ] as const;

    for (const [intent, expected] of cases) {
      const normalized = normalizeMovementIntent(intent);
      expect(resolveVisualDirection(normalized, previous)).toBe(expected);
    }
  });

  it('preserves the previous visual direction when movement stops', () => {
    expect(resolveVisualDirection({ x: 0, y: 0 }, 'nw')).toBe('nw');
  });

  it('projects diagonal movement onto the existing cardinal save facing', () => {
    expect(resolvePersistedFacing({ x: 1, y: 1 }, 'up')).toBe('down');
    expect(resolvePersistedFacing({ x: -1, y: -1 }, 'down')).toBe('up');
    expect(resolvePersistedFacing({ x: 1, y: 0.5 }, 'up')).toBe('right');
    expect(resolvePersistedFacing({ x: -1, y: 0.5 }, 'up')).toBe('left');
  });

  it('retains persisted facing while idle', () => {
    expect(resolvePersistedFacing({ x: 0, y: 0 }, 'left')).toBe('left');
  });

  it('selects walk while moving and idle without losing direction when stopped', () => {
    const walking = resolvePlayerMotion({ x: 1, y: 1 }, 's', 'down');
    expect(walking.animation).toBe('walk');
    expect(walking.visualDirection).toBe('se');
    expect(walking.persistedFacing).toBe('down');
    expect(Math.hypot(walking.intent.x, walking.intent.y)).toBeCloseTo(1);

    const idle = resolvePlayerMotion({ x: 0, y: 0 }, 'se', 'right');
    expect(idle.animation).toBe('idle');
    expect(idle.visualDirection).toBe('se');
    expect(idle.persistedFacing).toBe('right');
  });
});

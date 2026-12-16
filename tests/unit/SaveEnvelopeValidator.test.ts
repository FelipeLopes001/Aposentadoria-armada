import { describe, expect, it } from 'vitest';
import {
  CURRENT_SAVE_FORMAT_VERSION,
  SAVE_FORMAT,
  type SaveEnvelope
} from '../../src/domain/save/SaveEnvelope';
import { isGameState, isSaveEnvelope, validateSaveEnvelope } from '../../src/domain/save/SaveEnvelopeValidator';
import type { GameState } from '../../src/domain/save/GameState';

const validState: GameState = {
  player: { x: 120, y: 240, facing: 'down', health: 100, stamina: 80 },
  world: { day: 1, season: 'spring', hour: 7, minute: 0, weather: 'sunny' },
  farm: { tilled: ['1,2'], watered: [], crops: { '1,2': { plantId: 'turnip', plantedDay: 1, growth: 0 } } },
  selectedTool: 'hand',
  inventory: { turnip_seed: 8, turnip: 0 },
  money: 250,
  vehicle: { x: 1152, y: 352, fuel: 100, upgrades: [] },
  skills: {},
  house: { stage: 1, unlockedRooms: ['main'], storage: {} },
  animals: [{ id: 'animal-1', speciesId: 'chicken', name: 'Pipoca', health: 100, happiness: 100, fed: false }],
  creatures: [{ id: 'creature-1', speciesId: 'fox', trust: 0, assignment: 'companion' }],
  spirits: [{ spiritId: 'spirit-1', pactLevel: 0, active: false, sanctuaryId: 'sanctuary-1' }]
};

const validEnvelope: SaveEnvelope = {
  format: SAVE_FORMAT,
  formatVersion: CURRENT_SAVE_FORMAT_VERSION,
  saveId: 'save-1',
  createdAt: '2026-12-16T00:00:00.000Z',
  updatedAt: '2026-12-16T00:00:00.000Z',
  gameVersion: '0.1.0',
  state: validState
};

describe('SaveEnvelopeValidator', () => {
  it('accepts a complete current envelope', () => {
    expect(validateSaveEnvelope(validEnvelope)).toEqual({ valid: true, value: validEnvelope });
    expect(isSaveEnvelope(validEnvelope)).toBe(true);
    expect(isGameState(validState)).toBe(true);
  });

  it('rejects non-object values and unknown formats', () => {
    expect(validateSaveEnvelope(null).valid).toBe(false);
    expect(validateSaveEnvelope('save').valid).toBe(false);
    expect(validateSaveEnvelope({ ...validEnvelope, format: 'other' }).valid).toBe(false);
  });

  it('rejects invalid and future format versions distinctly', () => {
    expect(validateSaveEnvelope({ ...validEnvelope, formatVersion: 0 }).reason).toContain('inválida');
    expect(validateSaveEnvelope({ ...validEnvelope, formatVersion: CURRENT_SAVE_FORMAT_VERSION + 1 }).reason).toContain('futura');
  });

  it('rejects missing metadata and invalid dates', () => {
    const { saveId: _saveId, ...withoutId } = validEnvelope;
    expect(validateSaveEnvelope(withoutId).valid).toBe(false);
    expect(validateSaveEnvelope({ ...validEnvelope, updatedAt: 'not-a-date' }).valid).toBe(false);
  });

  it('rejects incomplete or malformed game state', () => {
    expect(isGameState({ ...validState, player: { ...validState.player, x: Number.NaN } })).toBe(false);
    expect(isGameState({ ...validState, world: { ...validState.world, hour: 24 } })).toBe(false);
    expect(isGameState({ ...validState, inventory: { turnip: -1 } })).toBe(false);
    expect(isGameState({ ...validState, creatures: [{ ...validState.creatures[0], assignment: 'unknown' }] })).toBe(false);
  });

  it('does not mutate the provided state while validating', () => {
    const candidate = structuredClone(validEnvelope);
    const before = structuredClone(candidate);
    validateSaveEnvelope(candidate);
    expect(candidate).toEqual(before);
  });
});

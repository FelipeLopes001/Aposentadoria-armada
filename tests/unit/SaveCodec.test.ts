import { describe, expect, it } from 'vitest';
import {
  convertLegacySaveDataV2,
  decodeSaveEnvelope,
  encodeSaveEnvelope,
  isLegacySaveDataV2
} from '../../src/domain/save/SaveCodec';
import type { LegacySaveDataV2 } from '../../src/domain/save/LegacySaveDataV2';
import type { SaveEnvelope } from '../../src/domain/save/SaveEnvelope';

const legacySave: LegacySaveDataV2 = {
  version: 2,
  updatedAt: '2026-12-15T20:30:00.000Z',
  player: { x: 128, y: 256, facing: 'left', health: 90, stamina: 75 },
  world: { day: 12, season: 'summer', hour: 14, minute: 35, weather: 'rain' },
  farm: {
    tilled: ['2,3'],
    watered: ['2,3'],
    crops: { '2,3': { plantId: 'turnip', plantedDay: 10, growth: 2 } }
  },
  selectedTool: 'hoe',
  inventory: { turnip_seed: 4, wood: 12 },
  money: 375,
  vehicle: { x: 900, y: 600, fuel: 80, upgrades: ['basket'] },
  skills: { farming: 3 },
  house: { stage: 2, unlockedRooms: ['main', 'kitchen'], storage: { wood: 20 } },
  animals: [{ id: 'animal-1', speciesId: 'chicken', name: 'Pipoca', health: 95, happiness: 80, fed: true }],
  creatures: [{ id: 'creature-1', speciesId: 'fox', trust: 4, assignment: 'companion' }],
  spirits: [{ spiritId: 'spirit-1', pactLevel: 2, active: true, sanctuaryId: 'sanctuary-1' }]
};

const metadata = { saveId: 'legacy-slot-1', gameVersion: '0.1.0' };

describe('SaveCodec', () => {
  it('recognizes only complete legacy v2 saves', () => {
    expect(isLegacySaveDataV2(legacySave)).toBe(true);
    expect(isLegacySaveDataV2({ ...legacySave, version: 1 })).toBe(false);
    expect(isLegacySaveDataV2({ ...legacySave, updatedAt: 'invalid' })).toBe(false);
    expect(isLegacySaveDataV2({ ...legacySave, money: -1 })).toBe(false);
  });

  it('converts legacy v2 to the canonical envelope', () => {
    const result = convertLegacySaveDataV2(legacySave, metadata);
    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.value.format).toBe('aposentadoria-armada-save');
    expect(result.value.formatVersion).toBe(1);
    expect(result.value.saveId).toBe(metadata.saveId);
    expect(result.value.gameVersion).toBe(metadata.gameVersion);
    expect(result.value.createdAt).toBe(legacySave.updatedAt);
    expect(result.value.updatedAt).toBe(legacySave.updatedAt);
    expect(result.value.state).toEqual({
      player: legacySave.player,
      world: legacySave.world,
      farm: legacySave.farm,
      selectedTool: legacySave.selectedTool,
      inventory: legacySave.inventory,
      money: legacySave.money,
      vehicle: legacySave.vehicle,
      skills: legacySave.skills,
      house: legacySave.house,
      animals: legacySave.animals,
      creatures: legacySave.creatures,
      spirits: legacySave.spirits
    });
  });

  it('is deterministic when input and metadata are unchanged', () => {
    const first = convertLegacySaveDataV2(legacySave, metadata);
    const second = convertLegacySaveDataV2(legacySave, metadata);
    expect(first).toEqual(second);
  });

  it('does not mutate input and returns an independent nested state copy', () => {
    const before = structuredClone(legacySave);
    const result = convertLegacySaveDataV2(legacySave, metadata);
    expect(legacySave).toEqual(before);
    expect(result.success).toBe(true);
    if (!result.success) return;

    result.value.state.player.x = 999;
    expect(legacySave.player.x).toBe(before.player.x);
  });

  it('rejects malformed, incomplete, and unsupported legacy data', () => {
    expect(convertLegacySaveDataV2(null, metadata).success).toBe(false);
    expect(convertLegacySaveDataV2({ ...legacySave, version: 3 }, metadata).success).toBe(false);
    expect(convertLegacySaveDataV2({ ...legacySave, inventory: { wood: -10 } }, metadata).success).toBe(false);
    expect(convertLegacySaveDataV2(legacySave, { ...metadata, saveId: ' ' }).success).toBe(false);
  });

  it('encodes and decodes a validated envelope without data loss', () => {
    const converted = convertLegacySaveDataV2(legacySave, metadata);
    expect(converted.success).toBe(true);
    if (!converted.success) return;

    const encoded = encodeSaveEnvelope(converted.value);
    expect(encoded.success).toBe(true);
    if (!encoded.success) return;

    const decoded = decodeSaveEnvelope(encoded.value);
    expect(decoded).toEqual({ success: true, value: converted.value });
  });

  it('rejects invalid JSON and invalid envelopes during decode/encode', () => {
    expect(decodeSaveEnvelope('{broken').success).toBe(false);
    expect(encodeSaveEnvelope({ format: 'wrong' }).success).toBe(false);
  });
});

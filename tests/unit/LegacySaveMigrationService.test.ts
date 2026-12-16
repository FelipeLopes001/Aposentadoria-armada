import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it } from 'vitest';
import { IndexedDbSaveRepository } from '../../src/infrastructure/persistence/IndexedDbSaveRepository';
import { LegacySaveMigrationService, type StorageReader } from '../../src/application/save/LegacySaveMigrationService';

const names: string[] = [];
const makeRepository = () => {
  const name = 'migration-test-' + crypto.randomUUID();
  names.push(name);
  return new IndexedDbSaveRepository(name);
};
const makeLegacy = (money = 250) => ({
  version: 2, updatedAt: '2026-12-15T20:30:00.000Z',
  player: { x: 10, y: 20, facing: 'down', health: 100, stamina: 100 },
  world: { day: 1, season: 'spring', hour: 7, minute: 0, weather: 'sunny' },
  farm: { tilled: [], watered: [], crops: {} }, selectedTool: 'hand',
  inventory: { turnip_seed: 8 }, money,
  vehicle: { x: 1152, y: 352, fuel: 100, upgrades: [] }, skills: {},
  house: { stage: 1, unlockedRooms: ['main'], storage: {} },
  animals: [], creatures: [], spirits: []
});
class MemoryStorage implements StorageReader {
  constructor(private readonly values: Map<string, string>) {}
  get length(): number { return this.values.size; }
  key(index: number): string | null { return [...this.values.keys()][index] ?? null; }
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
}
afterEach(async () => {
  await Promise.all(names.splice(0).map(name => new Promise<void>(resolve => {
    const request = indexedDB.deleteDatabase(name);
    request.onsuccess = () => resolve();
    request.onerror = () => resolve();
    request.onblocked = () => resolve();
  })));
});

describe('LegacySaveMigrationService', () => {
  it('copies all legacy slots and backups without changing their source strings', async () => {
    const values = new Map([
      ['aposentadoria-armada:save:slot-1', JSON.stringify(makeLegacy())],
      ['aposentadoria-armada:save:slot-1:backup', JSON.stringify(makeLegacy(200))],
      ['aposentadoria-armada:save:slot-4', JSON.stringify(makeLegacy(400))]
    ]);
    const before = new Map(values);
    const repository = makeRepository();
    const service = new LegacySaveMigrationService(repository, '0.1.0');
    const report = await service.migrateAll(new MemoryStorage(values));
    expect(report.migrated).toBe(3);
    expect((await repository.loadSlot(1))?.state.money).toBe(250);
    expect((await repository.loadSlot(4))?.state.money).toBe(400);
    expect((await repository.listBackups(1)).some(item => item.envelope.state.money === 200)).toBe(true);
    expect(values).toEqual(before);
  });

  it('preserves invalid and future-version values and reports them', async () => {
    const invalid = '{bad json';
    const future = JSON.stringify({ ...makeLegacy(), version: 9 });
    const values = new Map([
      ['aposentadoria-armada:save:slot-1', invalid],
      ['aposentadoria-armada:save:slot-2', future]
    ]);
    const report = await new LegacySaveMigrationService(makeRepository(), '0.1.0')
      .migrateAll(new MemoryStorage(values));
    expect(report.invalid).toBe(1);
    expect(report.futureVersion).toBe(1);
    expect(values.get('aposentadoria-armada:save:slot-1')).toBe(invalid);
    expect(values.get('aposentadoria-armada:save:slot-2')).toBe(future);
  });
});

import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it } from 'vitest';
import { IndexedDbSaveRepository } from '../../src/infrastructure/persistence/IndexedDbSaveRepository';
import { SaveService } from '../../src/application/save/SaveService';
import type { GameState } from '../../src/domain/save/GameState';

const names: string[] = [];
const makeService = () => {
  const name = 'service-test-' + crypto.randomUUID();
  names.push(name);
  return new SaveService(new IndexedDbSaveRepository(name), {
    gameVersion: '0.1.0',
    now: () => '2026-12-16T00:00:00.000Z',
    createSaveId: () => 'generated-save'
  });
};
const validState: GameState = {
  player: { x: 1, y: 2, facing: 'down', health: 100, stamina: 100 },
  world: { day: 1, season: 'spring', hour: 7, minute: 0, weather: 'sunny' },
  farm: { tilled: [], watered: [], crops: {} },
  selectedTool: 'hand', inventory: {}, money: 0,
  vehicle: { x: 0, y: 0, fuel: 100, upgrades: [] },
  skills: {}, house: { stage: 1, unlockedRooms: ['main'], storage: {} },
  animals: [], creatures: [], spirits: []
};
afterEach(async () => {
  await Promise.all(names.splice(0).map(name => new Promise<void>(resolve => {
    const request = indexedDB.deleteDatabase(name);
    request.onsuccess = () => resolve();
    request.onerror = () => resolve();
    request.onblocked = () => resolve();
  })));
});

describe('SaveService', () => {
  it('creates a versioned envelope and retains its identity on later saves', async () => {
    const service = makeService();
    const first = await service.save(1, validState);
    const second = await service.save(1, { ...validState, player: { ...validState.player, x: 99 } });
    expect(first.saveId).toBe('generated-save');
    expect(second.saveId).toBe(first.saveId);
    expect(second.createdAt).toBe(first.createdAt);
    expect(second.state.player.x).toBe(99);
  });

  it('serializes concurrent updates so partial changes are not lost', async () => {
    const service = makeService();
    await service.save(1, validState);
    await Promise.all([
      service.update(1, current => ({ ...current!, money: current!.money + 10 })),
      service.update(1, current => ({ ...current!, inventory: { ...current!.inventory, seed: 3 } }))
    ]);
    const loaded = await service.load(1);
    expect(loaded?.state.money).toBe(10);
    expect(loaded?.state.inventory.seed).toBe(3);
  });

  it('waits for queued writes before returning a read', async () => {
    const service = makeService();
    await service.save(1, validState);
    const pendingUpdate = service.update(1, current => ({
      ...current!, money: current!.money + 25
    }));
    const pendingRead = service.load(1);
    await pendingUpdate;
    expect((await pendingRead)?.state.money).toBe(25);
  });

  it('exports and imports validated envelopes', async () => {
    const service = makeService();
    await service.save(1, validState);
    const exported = await service.exportSlot(1);
    await service.importSlot(2, exported);
    expect((await service.load(2))?.state).toEqual(validState);
  });

  it('rejects invalid state without changing the existing save', async () => {
    const service = makeService();
    await service.save(1, validState);
    await expect(service.save(1, { ...validState, money: -1 })).rejects.toThrow();
    expect((await service.load(1))?.state.money).toBe(0);
  });
});

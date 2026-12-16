import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it } from 'vitest';
import { IndexedDbSaveRepository } from '../../src/infrastructure/persistence/IndexedDbSaveRepository';
import type { SaveEnvelope } from '../../src/domain/save/SaveEnvelope';
import { SAVE_FORMAT, CURRENT_SAVE_FORMAT_VERSION } from '../../src/domain/save/SaveEnvelope';
import type { GameState } from '../../src/domain/save/GameState';

const databaseNames: string[] = [];
const makeRepository = (): IndexedDbSaveRepository => {
  const name = 'saves-test-' + crypto.randomUUID();
  databaseNames.push(name);
  return new IndexedDbSaveRepository(name);
};

const state: GameState = {
  player: { x: 10, y: 20, facing: 'down', health: 100, stamina: 100 },
  world: { day: 1, season: 'spring', hour: 7, minute: 0, weather: 'sunny' },
  farm: { tilled: [], watered: [], crops: {} },
  selectedTool: 'hand', inventory: { turnip_seed: 8 }, money: 250,
  vehicle: { x: 1152, y: 352, fuel: 100, upgrades: [] },
  skills: {}, house: { stage: 1, unlockedRooms: ['main'], storage: {} },
  animals: [], creatures: [], spirits: []
};

const envelope = (id: string, x = 10): SaveEnvelope => ({
  format: SAVE_FORMAT, formatVersion: CURRENT_SAVE_FORMAT_VERSION,
  saveId: id, createdAt: '2026-12-16T00:00:00.000Z',
  updatedAt: '2026-12-16T00:00:00.000Z', gameVersion: '0.1.0',
  state: { ...structuredClone(state), player: { ...state.player, x } }
});

afterEach(async () => {
  await Promise.all(databaseNames.splice(0).map(name => new Promise<void>(resolve => {
    const request = indexedDB.deleteDatabase(name);
    request.onsuccess = () => resolve();
    request.onerror = () => resolve();
    request.onblocked = () => resolve();
  })));
});

describe('IndexedDbSaveRepository', () => {
  it('creates and lists independent slots in numeric order', async () => {
    const repository = makeRepository();
    await repository.saveSlot(10, envelope('ten'));
    await repository.saveSlot(2, envelope('two'));
    expect((await repository.listSlots()).map(slot => slot.slot)).toEqual([2, 10]);
    await expect(repository.loadSlot(2)).resolves.toEqual(envelope('two'));
  });

  it('creates an automatic backup before replacing a slot', async () => {
    const repository = makeRepository();
    await repository.saveSlot(1, envelope('first'));
    await repository.saveSlot(1, envelope('second', 99));
    const backups = await repository.listBackups(1);
    expect(backups).toHaveLength(1);
    expect(backups[0]?.reason).toBe('overwrite');
    expect(backups[0]?.envelope.saveId).toBe('first');
    await expect(repository.loadSlot(1)).resolves.toEqual(envelope('second', 99));
  });

  it('keeps the previous slot and backup set unchanged when the write transaction aborts', async () => {
    const repository = makeRepository();
    await repository.saveSlot(1, envelope('before-abort'));
    const prototype = IDBObjectStore.prototype as unknown as {
      put: (this: IDBObjectStore, ...args: unknown[]) => IDBRequest;
    };
    const originalPut = prototype.put;
    let putCount = 0;
    prototype.put = function (this: IDBObjectStore, ...args: unknown[]) {
      putCount++;
      if (putCount === 2) {
        this.transaction.abort();
        throw new DOMException('Falha simulada de quota.', 'AbortError');
      }
      return originalPut.apply(this, args);
    };
    try {
      await expect(repository.saveSlot(1, envelope('must-not-commit'))).rejects.toThrow();
    } finally {
      prototype.put = originalPut;
    }
    expect((await repository.loadSlot(1))?.saveId).toBe('before-abort');
    expect(await repository.listBackups(1)).toHaveLength(0);
  });

  it('creates manual backups and protects the current save during restore', async () => {
    const repository = makeRepository();
    await repository.saveSlot(1, envelope('first'));
    const manual = await repository.createManualBackup(1);
    await repository.saveSlot(1, envelope('second'));
    await repository.restoreBackup(1, manual.backupId);
    expect((await repository.loadSlot(1))?.saveId).toBe('first');
    expect((await repository.listBackups(1)).some(item => item.reason === 'restore')).toBe(true);
  });

  it('preserves the foundation snapshot when upgrading a version-1 database', async () => {
    const name = 'upgrade-test-' + crypto.randomUUID();
    databaseNames.push(name);
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open(name, 1);
      request.onupgradeneeded = () => request.result.createObjectStore('foundation');
      request.onsuccess = () => {
        const database = request.result;
        const transaction = database.transaction('foundation', 'readwrite');
        transaction.objectStore('foundation').put({
          version: 1, player: { x: 77, y: 88 }, selectedTool: 2,
          updatedAt: '2026-12-16T00:00:00.000Z'
        }, 'current');
        transaction.oncomplete = () => { database.close(); resolve(); };
        transaction.onerror = () => reject(transaction.error);
      };
      request.onerror = () => reject(request.error);
    });
    const repository = new IndexedDbSaveRepository(name);
    await repository.saveSlot(1, envelope('upgraded'));
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(name, 2);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const transaction = database.transaction('foundation', 'readonly');
    const snapshot = await new Promise<unknown>((resolve, reject) => {
      const request = transaction.objectStore('foundation').get('current');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    expect(snapshot).toEqual({
      version: 1, player: { x: 77, y: 88 }, selectedTool: 2,
      updatedAt: '2026-12-16T00:00:00.000Z'
    });
    database.close();
  });

  it('keeps migration idempotent and refuses to overwrite an existing slot', async () => {
    const repository = makeRepository();
    const first = await repository.migrateLegacySlot(1, envelope('legacy'), 'legacy:slot-1', 'fp1');
    const repeated = await repository.migrateLegacySlot(1, envelope('legacy'), 'legacy:slot-1', 'fp1');
    expect(first.status).toBe('migrated');
    expect(repeated.status).toBe('already-migrated');

    await repository.saveSlot(2, envelope('modern'));
    const conflict = await repository.migrateLegacySlot(2, envelope('legacy-2'), 'legacy:slot-2', 'fp2');
    expect(conflict.status).toBe('conflict');
    expect((await repository.loadSlot(2))?.saveId).toBe('modern');
  });
});

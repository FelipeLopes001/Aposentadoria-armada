import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it } from 'vitest';
import { IndexedDbFoundationSaveRepository } from '../../src/infrastructure/persistence/IndexedDbFoundationSaveRepository';
import type { FoundationSnapshot } from '../../src/application/foundation/FoundationSnapshot';

const databases: string[] = [];
const makeRepository = (): IndexedDbFoundationSaveRepository => {
  const name = 'foundation-test-' + crypto.randomUUID();
  databases.push(name);
  return new IndexedDbFoundationSaveRepository(name);
};

const snapshot: FoundationSnapshot = {
  version: 1,
  player: { x: 245, y: 310 },
  selectedTool: 3,
  updatedAt: '2026-12-16T00:00:00.000Z'
};

afterEach(async () => {
  await Promise.all(databases.splice(0).map(name => new Promise<void>(resolve => {
    const request = indexedDB.deleteDatabase(name);
    request.onsuccess = () => resolve();
    request.onerror = () => resolve();
    request.onblocked = () => resolve();
  })));
});

describe('FoundationSaveRepository', () => {
  it('returns null when no foundation snapshot exists', async () => {
    const repository = makeRepository();
    await expect(repository.load()).resolves.toBeNull();
  });

  it('persists and reloads a versioned foundation snapshot', async () => {
    const repository = makeRepository();
    await repository.save(snapshot);
    await expect(repository.load()).resolves.toEqual(snapshot);
  });
});

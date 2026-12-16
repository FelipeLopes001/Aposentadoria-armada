import type { FoundationSnapshot } from '../../application/foundation/FoundationSnapshot';
import { FOUNDATION_STORE, openGameDatabase, requestResult, transactionComplete } from './GameDatabase';

const RECORD_KEY = 'current';

export class IndexedDbFoundationSaveRepository {
  constructor(private readonly databaseName?: string) {}

  async save(snapshot: FoundationSnapshot): Promise<void> {
    const database = await openGameDatabase(this.databaseName);
    try {
      const transaction = database.transaction(FOUNDATION_STORE, 'readwrite');
      transaction.objectStore(FOUNDATION_STORE).put(snapshot, RECORD_KEY);
      await transactionComplete(transaction);
    } finally {
      database.close();
    }
  }

  async load(): Promise<FoundationSnapshot | null> {
    const database = await openGameDatabase(this.databaseName);
    try {
      const transaction = database.transaction(FOUNDATION_STORE, 'readonly');
      const value: unknown = await requestResult(transaction.objectStore(FOUNDATION_STORE).get(RECORD_KEY));
      await transactionComplete(transaction);
      if (!value || typeof value !== 'object') return null;
      const candidate = value as Partial<FoundationSnapshot>;
      if (
        candidate.version !== 1 ||
        !candidate.player ||
        typeof candidate.player.x !== 'number' ||
        typeof candidate.player.y !== 'number' ||
        typeof candidate.selectedTool !== 'number' ||
        typeof candidate.updatedAt !== 'string'
      ) return null;
      return candidate as FoundationSnapshot;
    } finally {
      database.close();
    }
  }
}

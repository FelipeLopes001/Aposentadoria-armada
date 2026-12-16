export interface FoundationSnapshot {
  version: 1;
  player: { x: number; y: number };
  selectedTool: number;
  updatedAt: string;
}

const STORE_NAME = 'foundation';
const RECORD_KEY = 'current';

export class IndexedDbFoundationSaveRepository {
  constructor(private readonly databaseName = 'aposentadoria-armada') {}

  private open(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB não está disponível neste navegador.'));
        return;
      }
      const request = indexedDB.open(this.databaseName, 1);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(STORE_NAME)) {
          database.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('Falha ao abrir IndexedDB.'));
      request.onblocked = () => reject(new Error('A abertura do banco foi bloqueada.'));
    });
  }

  async save(snapshot: FoundationSnapshot): Promise<void> {
    const database = await this.open();
    try {
      await new Promise<void>((resolve, reject) => {
        const transaction = database.transaction(STORE_NAME, 'readwrite');
        transaction.objectStore(STORE_NAME).put(snapshot, RECORD_KEY);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error ?? new Error('Falha ao salvar.'));
        transaction.onabort = () => reject(transaction.error ?? new Error('Salvamento cancelado.'));
      });
    } finally {
      database.close();
    }
  }

  async load(): Promise<FoundationSnapshot | null> {
    const database = await this.open();
    try {
      return await new Promise<FoundationSnapshot | null>((resolve, reject) => {
        const transaction = database.transaction(STORE_NAME, 'readonly');
        const request = transaction.objectStore(STORE_NAME).get(RECORD_KEY);
        request.onsuccess = () => {
          const value: unknown = request.result;
          if (!value || typeof value !== 'object') {
            resolve(null);
            return;
          }
          const candidate = value as Partial<FoundationSnapshot>;
          if (
            candidate.version !== 1 ||
            !candidate.player ||
            typeof candidate.player.x !== 'number' ||
            typeof candidate.player.y !== 'number' ||
            typeof candidate.selectedTool !== 'number' ||
            typeof candidate.updatedAt !== 'string'
          ) {
            resolve(null);
            return;
          }
          resolve(candidate as FoundationSnapshot);
        };
        request.onerror = () => reject(request.error ?? new Error('Falha ao carregar.'));
      });
    } finally {
      database.close();
    }
  }
}

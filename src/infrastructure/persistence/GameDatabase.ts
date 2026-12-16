export const GAME_DATABASE_NAME = 'aposentadoria-armada';
export const GAME_DATABASE_VERSION = 2;
export const FOUNDATION_STORE = 'foundation';
export const SAVE_STORE = 'saves';
export const BACKUP_STORE = 'backups';
export const MIGRATION_STORE = 'migrations';

export function openGameDatabase(databaseName = GAME_DATABASE_NAME): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB não está disponível neste navegador.'));
      return;
    }
    const request = indexedDB.open(databaseName, GAME_DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(FOUNDATION_STORE)) database.createObjectStore(FOUNDATION_STORE);
      if (!database.objectStoreNames.contains(SAVE_STORE)) database.createObjectStore(SAVE_STORE);
      if (!database.objectStoreNames.contains(BACKUP_STORE)) database.createObjectStore(BACKUP_STORE);
      if (!database.objectStoreNames.contains(MIGRATION_STORE)) database.createObjectStore(MIGRATION_STORE);
    };
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
    request.onerror = () => reject(request.error ?? new Error('Falha ao abrir IndexedDB.'));
    request.onblocked = () => reject(new Error('A atualização do banco foi bloqueada por outra aba aberta.'));
  });
}

export function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Falha na operação IndexedDB.'));
  });
}

export function transactionComplete(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Transação IndexedDB falhou.'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Transação IndexedDB foi cancelada.'));
  });
}

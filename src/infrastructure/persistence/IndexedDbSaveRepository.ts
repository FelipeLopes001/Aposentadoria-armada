import { validateSaveEnvelope } from '../../domain/save/SaveEnvelopeValidator';
import type { SaveEnvelope } from '../../domain/save/SaveEnvelope';
import {
  BACKUP_STORE,
  MIGRATION_STORE,
  SAVE_STORE,
  openGameDatabase,
  requestResult,
  transactionComplete
} from './GameDatabase';

export type BackupReason = 'manual' | 'overwrite' | 'restore' | 'import' | 'legacy-migration';

export interface SaveSlotRecord {
  slot: number;
  envelope: SaveEnvelope;
  updatedAt: string;
}

export interface SaveBackupRecord {
  backupId: string;
  slot: number;
  createdAt: string;
  reason: BackupReason;
  envelope: SaveEnvelope;
}

export type LegacyMigrationStatus =
  | 'migrated'
  | 'already-migrated'
  | 'invalid'
  | 'future-version'
  | 'conflict'
  | 'failed';

export interface LegacyMigrationRecord {
  sourceKey: string;
  slot: number;
  fingerprint: string;
  status: Exclude<LegacyMigrationStatus, 'already-migrated' | 'failed'>;
  processedAt: string;
  message?: string;
}

export interface LegacyMigrationResult {
  status: LegacyMigrationStatus;
  message?: string;
}

const createId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
};

const assertSlot = (slot: number): void => {
  if (!Number.isSafeInteger(slot) || slot < 1) throw new Error('O número do slot precisa ser um inteiro positivo.');
};

const assertEnvelope = (value: unknown): SaveEnvelope => {
  const result = validateSaveEnvelope(value);
  if (!result.valid) throw new Error(result.reason);
  return result.value;
};

export class IndexedDbSaveRepository {
  constructor(private readonly databaseName?: string) {}

  async loadSlot(slot: number): Promise<SaveEnvelope | null> {
    assertSlot(slot);
    const database = await openGameDatabase(this.databaseName);
    try {
      const transaction = database.transaction(SAVE_STORE, 'readonly');
      const record = await requestResult(transaction.objectStore(SAVE_STORE).get(slot)) as SaveSlotRecord | undefined;
      await transactionComplete(transaction);
      return record ? assertEnvelope(record.envelope) : null;
    } finally {
      database.close();
    }
  }

  async listSlots(): Promise<SaveSlotRecord[]> {
    const database = await openGameDatabase(this.databaseName);
    try {
      const transaction = database.transaction(SAVE_STORE, 'readonly');
      const records = await requestResult(transaction.objectStore(SAVE_STORE).getAll()) as SaveSlotRecord[];
      await transactionComplete(transaction);
      return records.map(record => ({ ...record, envelope: assertEnvelope(record.envelope) }))
        .sort((a, b) => a.slot - b.slot);
    } finally {
      database.close();
    }
  }

  async saveSlot(slot: number, envelope: SaveEnvelope): Promise<void> {
    assertSlot(slot);
    const validEnvelope = assertEnvelope(envelope);
    const database = await openGameDatabase(this.databaseName);
    try {
      const transaction = database.transaction([SAVE_STORE, BACKUP_STORE], 'readwrite');
      const saves = transaction.objectStore(SAVE_STORE);
      const backups = transaction.objectStore(BACKUP_STORE);
      const current = await requestResult(saves.get(slot)) as SaveSlotRecord | undefined;
      if (current) {
        const previous = assertEnvelope(current.envelope);
        const backup: SaveBackupRecord = {
          backupId: createId(), slot, createdAt: new Date().toISOString(),
          reason: 'overwrite', envelope: previous
        };
        backups.put(backup, backup.backupId);
      }
      saves.put({ slot, envelope: validEnvelope, updatedAt: validEnvelope.updatedAt } satisfies SaveSlotRecord, slot);
      await transactionComplete(transaction);
    } finally {
      database.close();
    }
  }

  async createManualBackup(slot: number): Promise<SaveBackupRecord> {
    assertSlot(slot);
    const database = await openGameDatabase(this.databaseName);
    try {
      const transaction = database.transaction([SAVE_STORE, BACKUP_STORE], 'readwrite');
      const current = await requestResult(transaction.objectStore(SAVE_STORE).get(slot)) as SaveSlotRecord | undefined;
      if (!current) {
        transaction.abort();
        throw new Error('Não existe salvamento neste slot para criar backup.');
      }
      const backup: SaveBackupRecord = {
        backupId: createId(), slot, createdAt: new Date().toISOString(),
        reason: 'manual', envelope: assertEnvelope(current.envelope)
      };
      transaction.objectStore(BACKUP_STORE).put(backup, backup.backupId);
      await transactionComplete(transaction);
      return backup;
    } finally {
      database.close();
    }
  }

  async listBackups(slot: number): Promise<SaveBackupRecord[]> {
    assertSlot(slot);
    const database = await openGameDatabase(this.databaseName);
    try {
      const transaction = database.transaction(BACKUP_STORE, 'readonly');
      const records = await requestResult(transaction.objectStore(BACKUP_STORE).getAll()) as SaveBackupRecord[];
      await transactionComplete(transaction);
      return records.filter(record => record.slot === slot)
        .map(record => ({ ...record, envelope: assertEnvelope(record.envelope) }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } finally {
      database.close();
    }
  }

  async restoreBackup(slot: number, backupId: string): Promise<SaveEnvelope> {
    assertSlot(slot);
    const database = await openGameDatabase(this.databaseName);
    try {
      const transaction = database.transaction([SAVE_STORE, BACKUP_STORE], 'readwrite');
      const backups = transaction.objectStore(BACKUP_STORE);
      const backup = await requestResult(backups.get(backupId)) as SaveBackupRecord | undefined;
      if (!backup || backup.slot !== slot) {
        transaction.abort();
        throw new Error('Backup não encontrado neste slot.');
      }
      const restored = assertEnvelope(backup.envelope);
      const saves = transaction.objectStore(SAVE_STORE);
      const current = await requestResult(saves.get(slot)) as SaveSlotRecord | undefined;
      if (current) {
        const currentEnvelope = assertEnvelope(current.envelope);
        const protection: SaveBackupRecord = {
          backupId: createId(), slot, createdAt: new Date().toISOString(),
          reason: 'restore', envelope: currentEnvelope
        };
        backups.put(protection, protection.backupId);
      }
      saves.put({ slot, envelope: restored, updatedAt: restored.updatedAt } satisfies SaveSlotRecord, slot);
      await transactionComplete(transaction);
      return restored;
    } finally {
      database.close();
    }
  }

  async migrateLegacySlot(
    slot: number, envelope: SaveEnvelope, sourceKey: string, fingerprint: string
  ): Promise<LegacyMigrationResult> {
    assertSlot(slot);
    const validEnvelope = assertEnvelope(envelope);
    const database = await openGameDatabase(this.databaseName);
    try {
      const transaction = database.transaction([SAVE_STORE, MIGRATION_STORE], 'readwrite');
      const migrations = transaction.objectStore(MIGRATION_STORE);
      const previousMigration = await requestResult(migrations.get(sourceKey)) as LegacyMigrationRecord | undefined;
      if (previousMigration?.fingerprint === fingerprint && previousMigration.status === 'migrated') {
        transaction.abort();
        return { status: 'already-migrated' };
      }
      const saves = transaction.objectStore(SAVE_STORE);
      const current = await requestResult(saves.get(slot)) as SaveSlotRecord | undefined;
      if (current) {
        migrations.put({
          sourceKey, slot, fingerprint, status: 'conflict',
          processedAt: new Date().toISOString(), message: 'O slot moderno já contém um salvamento.'
        } satisfies LegacyMigrationRecord, sourceKey);
        await transactionComplete(transaction);
        return { status: 'conflict', message: 'O slot moderno já contém um salvamento.' };
      }
      saves.put({ slot, envelope: validEnvelope, updatedAt: validEnvelope.updatedAt } satisfies SaveSlotRecord, slot);
      migrations.put({
        sourceKey, slot, fingerprint, status: 'migrated', processedAt: new Date().toISOString()
      } satisfies LegacyMigrationRecord, sourceKey);
      await transactionComplete(transaction);
      return { status: 'migrated' };
    } finally {
      database.close();
    }
  }

  async migrateLegacyBackup(
    slot: number, envelope: SaveEnvelope, sourceKey: string, fingerprint: string
  ): Promise<LegacyMigrationResult> {
    assertSlot(slot);
    const validEnvelope = assertEnvelope(envelope);
    const database = await openGameDatabase(this.databaseName);
    try {
      const transaction = database.transaction([BACKUP_STORE, MIGRATION_STORE], 'readwrite');
      const migrations = transaction.objectStore(MIGRATION_STORE);
      const previousMigration = await requestResult(migrations.get(sourceKey)) as LegacyMigrationRecord | undefined;
      if (previousMigration?.fingerprint === fingerprint && previousMigration.status === 'migrated') {
        transaction.abort();
        return { status: 'already-migrated' };
      }
      const backup: SaveBackupRecord = {
        backupId: createId(), slot, createdAt: new Date().toISOString(),
        reason: 'legacy-migration', envelope: validEnvelope
      };
      transaction.objectStore(BACKUP_STORE).put(backup, backup.backupId);
      migrations.put({
        sourceKey, slot, fingerprint, status: 'migrated', processedAt: new Date().toISOString()
      } satisfies LegacyMigrationRecord, sourceKey);
      await transactionComplete(transaction);
      return { status: 'migrated' };
    } finally {
      database.close();
    }
  }

  async recordMigration(record: LegacyMigrationRecord): Promise<void> {
    const database = await openGameDatabase(this.databaseName);
    try {
      const transaction = database.transaction(MIGRATION_STORE, 'readwrite');
      transaction.objectStore(MIGRATION_STORE).put(record, record.sourceKey);
      await transactionComplete(transaction);
    } finally {
      database.close();
    }
  }
}

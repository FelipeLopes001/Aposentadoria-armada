import {
  type LegacyMigrationRecord,
  type LegacyMigrationResult,
  IndexedDbSaveRepository
} from '../../infrastructure/persistence/IndexedDbSaveRepository';
import { convertLegacySaveDataV2 } from '../../domain/save/SaveCodec';

export interface StorageReader {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
}

export interface LegacyMigrationReport {
  scanned: number;
  migrated: number;
  alreadyMigrated: number;
  invalid: number;
  futureVersion: number;
  conflicts: number;
  failed: number;
  results: Array<{ sourceKey: string; slot: number; status: LegacyMigrationResult['status']; message?: string }>;
}

const PREFIX = 'aposentadoria-armada:save:';
const SOURCE_PATTERN = /^aposentadoria-armada:save:slot-(\d+)(:backup)?$/;

const fingerprint = (raw: string): string => {
  let hash = 2166136261;
  for (let index = 0; index < raw.length; index++) {
    hash ^= raw.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return raw.length + ':' + (hash >>> 0).toString(16);
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export class LegacySaveMigrationService {
  constructor(
    private readonly repository: IndexedDbSaveRepository,
    private readonly gameVersion: string,
    private readonly now: () => string = () => new Date().toISOString()
  ) {}

  async migrateAll(storage: StorageReader): Promise<LegacyMigrationReport> {
    const sources: Array<{ key: string; slot: number; backup: boolean }> = [];
    for (let index = 0; index < storage.length; index++) {
      const key = storage.key(index);
      if (!key || !key.startsWith(PREFIX)) continue;
      const match = SOURCE_PATTERN.exec(key);
      if (!match) continue;
      const slot = Number(match[1]);
      if (!Number.isSafeInteger(slot) || slot < 1) continue;
      sources.push({ key, slot, backup: Boolean(match[2]) });
    }
    sources.sort((a, b) => a.slot - b.slot || Number(a.backup) - Number(b.backup));

    const report: LegacyMigrationReport = {
      scanned: sources.length, migrated: 0, alreadyMigrated: 0, invalid: 0,
      futureVersion: 0, conflicts: 0, failed: 0, results: []
    };

    for (const source of sources) {
      let status: LegacyMigrationResult['status'] = 'failed';
      let message: string | undefined;
      try {
        const raw = storage.getItem(source.key);
        if (raw === null) {
          status = 'invalid';
          message = 'A chave foi listada, mas o valor não está mais disponível.';
          await this.repository.recordMigration({
            sourceKey: source.key, slot: source.slot, fingerprint: 'missing',
            status: 'invalid', processedAt: this.now(), message
          });
        } else {
          const sourceFingerprint = fingerprint(raw);
          let parsed: unknown;
          try { parsed = JSON.parse(raw) as unknown; }
          catch {
            status = 'invalid';
            message = 'O conteúdo legado não é um JSON válido.';
          }

          if (status === 'failed') {
            if (!isRecord(parsed)) {
              status = 'invalid';
              message = 'O save legado não contém um objeto.';
            } else if (typeof parsed.version === 'number' && parsed.version > 2) {
              status = 'future-version';
              message = 'A versão legada é mais nova que a versão suportada pelo migrador.';
            } else if (parsed.version !== 2) {
              status = 'invalid';
              message = 'Somente saves legados completos da versão 2 podem ser migrados.';
            } else {
              const converted = convertLegacySaveDataV2(parsed, {
                saveId: 'legacy-' + source.slot + '-' + sourceFingerprint,
                gameVersion: this.gameVersion
              });
              if (!converted.success) {
                status = 'invalid';
                message = converted.reason;
              } else {
                const result = source.backup
                  ? await this.repository.migrateLegacyBackup(source.slot, converted.value, source.key, sourceFingerprint)
                  : await this.repository.migrateLegacySlot(source.slot, converted.value, source.key, sourceFingerprint);
                status = result.status;
                message = result.message;
              }
            }
          }

          if (status === 'invalid' || status === 'future-version') {
            const record: LegacyMigrationRecord = {
              sourceKey: source.key, slot: source.slot, fingerprint: sourceFingerprint,
              status, processedAt: this.now(), message
            };
            await this.repository.recordMigration(record);
          }
        }
      } catch (error) {
        status = 'failed';
        message = error instanceof Error ? error.message : 'Falha desconhecida durante a migração.';
      }

      if (status === 'migrated') report.migrated++;
      else if (status === 'already-migrated') report.alreadyMigrated++;
      else if (status === 'invalid') report.invalid++;
      else if (status === 'future-version') report.futureVersion++;
      else if (status === 'conflict') report.conflicts++;
      else report.failed++;
      report.results.push({ sourceKey: source.key, slot: source.slot, status, ...(message ? { message } : {}) });
    }

    return report;
  }
}

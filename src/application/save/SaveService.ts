import type { GameState } from '../../domain/save/GameState';
import { validateSaveEnvelope, isGameState } from '../../domain/save/SaveEnvelopeValidator';
import {
  CURRENT_SAVE_FORMAT_VERSION,
  SAVE_FORMAT,
  type SaveEnvelope
} from '../../domain/save/SaveEnvelope';
import type { SaveBackupRecord, SaveSlotRecord } from '../../infrastructure/persistence/IndexedDbSaveRepository';
import { IndexedDbSaveRepository } from '../../infrastructure/persistence/IndexedDbSaveRepository';
import { decodeSaveEnvelope } from '../../domain/save/SaveCodec';

export interface SaveServiceOptions {
  gameVersion: string;
  now?: () => string;
  createSaveId?: () => string;
}

const defaultId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
};

export class SaveService {
  private readonly now: () => string;
  private readonly createSaveId: () => string;
  private readonly queues = new Map<number, Promise<unknown>>();

  constructor(
    private readonly repository: IndexedDbSaveRepository,
    private readonly options: SaveServiceOptions
  ) {
    this.now = options.now ?? (() => new Date().toISOString());
    this.createSaveId = options.createSaveId ?? defaultId;
  }

  private serialize<T>(slot: number, action: () => Promise<T>): Promise<T> {
    const previous = this.queues.get(slot) ?? Promise.resolve();
    const current = previous.catch(() => undefined).then(action);
    this.queues.set(slot, current);
    void current.finally(() => {
      if (this.queues.get(slot) === current) this.queues.delete(slot);
    }).catch(() => undefined);
    return current;
  }

  load(slot = 1): Promise<SaveEnvelope | null> {
    return this.repository.loadSlot(slot);
  }

  listSlots(): Promise<SaveSlotRecord[]> {
    return this.repository.listSlots();
  }

  save(slot: number, state: GameState): Promise<SaveEnvelope> {
    return this.serialize(slot, async () => {
      if (!isGameState(state)) throw new Error('O estado do jogo está inválido; o save não foi alterado.');
      const previous = await this.repository.loadSlot(slot);
      const now = this.now();
      const envelope: SaveEnvelope = {
        format: SAVE_FORMAT,
        formatVersion: CURRENT_SAVE_FORMAT_VERSION,
        saveId: previous?.saveId ?? this.createSaveId(),
        createdAt: previous?.createdAt ?? now,
        updatedAt: now,
        gameVersion: this.options.gameVersion,
        state: structuredClone(state)
      };
      const validation = validateSaveEnvelope(envelope);
      if (!validation.valid) throw new Error(validation.reason);
      await this.repository.saveSlot(slot, validation.value);
      return validation.value;
    });
  }

  update(slot: number, updater: (current: GameState | null) => GameState): Promise<SaveEnvelope> {
    return this.serialize(slot, async () => {
      const current = await this.repository.loadSlot(slot);
      const next = updater(current?.state ?? null);
      if (!isGameState(next)) throw new Error('A atualização produziu um estado inválido; o save não foi alterado.');
      const now = this.now();
      const envelope: SaveEnvelope = {
        format: SAVE_FORMAT,
        formatVersion: CURRENT_SAVE_FORMAT_VERSION,
        saveId: current?.saveId ?? this.createSaveId(),
        createdAt: current?.createdAt ?? now,
        updatedAt: now,
        gameVersion: this.options.gameVersion,
        state: structuredClone(next)
      };
      const validation = validateSaveEnvelope(envelope);
      if (!validation.valid) throw new Error(validation.reason);
      await this.repository.saveSlot(slot, validation.value);
      return validation.value;
    });
  }

  createManualBackup(slot: number): Promise<SaveBackupRecord> {
    return this.repository.createManualBackup(slot);
  }

  listBackups(slot: number): Promise<SaveBackupRecord[]> {
    return this.repository.listBackups(slot);
  }

  restoreBackup(slot: number, backupId: string): Promise<SaveEnvelope> {
    return this.serialize(slot, () => this.repository.restoreBackup(slot, backupId));
  }

  async exportSlot(slot: number): Promise<string> {
    const envelope = await this.repository.loadSlot(slot);
    if (!envelope) throw new Error('Não existe salvamento neste slot.');
    return JSON.stringify(envelope, null, 2);
  }

  importSlot(slot: number, serialized: string): Promise<SaveEnvelope> {
    return this.serialize(slot, async () => {
      const decoded = decodeSaveEnvelope(serialized);
      if (!decoded.success) throw new Error(decoded.reason);
      await this.repository.saveSlot(slot, decoded.value);
      return decoded.value;
    });
  }
}

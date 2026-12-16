import {
  CURRENT_SAVE_FORMAT_VERSION,
  SAVE_FORMAT,
  type SaveEnvelope
} from './SaveEnvelope';
import { isGameState, validateSaveEnvelope } from './SaveEnvelopeValidator';
import type { GameState } from './GameState';
import type { LegacySaveDataV2 } from './LegacySaveDataV2';

export interface LegacyConversionMetadata {
  saveId: string;
  gameVersion: string;
}

export type CodecResult<T> =
  | { success: true; value: T }
  | { success: false; reason: string };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isValidDate = (value: unknown): value is string =>
  typeof value === 'string' &&
  value.trim().length > 0 &&
  Number.isFinite(Date.parse(value));

/**
 * Serializes only a validated current envelope. It never mutates the input.
 */
export function encodeSaveEnvelope(value: unknown): CodecResult<string> {
  const validation = validateSaveEnvelope(value);
  if (!validation.valid) return { success: false, reason: validation.reason };

  try {
    return { success: true, value: JSON.stringify(validation.value) };
  } catch {
    return { success: false, reason: 'Não foi possível serializar o envelope.' };
  }
}

/**
 * Parses and validates a serialized current envelope without touching storage.
 */
export function decodeSaveEnvelope(serialized: string): CodecResult<SaveEnvelope> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized) as unknown;
  } catch {
    return { success: false, reason: 'O conteúdo do save não é um JSON válido.' };
  }

  const validation = validateSaveEnvelope(parsed);
  if (!validation.valid) return { success: false, reason: validation.reason };
  return { success: true, value: validation.value };
}

/**
 * Pure conversion from the exact legacy SaveData v2 shape to the canonical
 * envelope. The caller supplies stable metadata; no clock, random ID, or
 * browser/storage API is consulted here.
 *
 * Legacy v2 has updatedAt but no creation timestamp. To avoid inventing
 * historical data, createdAt is initialized with that same known timestamp.
 */
export function convertLegacySaveDataV2(
  value: unknown,
  metadata: LegacyConversionMetadata
): CodecResult<SaveEnvelope> {
  if (!isRecord(value)) {
    return { success: false, reason: 'O save legado precisa ser um objeto.' };
  }
  if (value.version !== 2) {
    return { success: false, reason: 'Somente SaveData versão 2 pode ser convertido nesta etapa.' };
  }
  if (!isValidDate(value.updatedAt)) {
    return { success: false, reason: 'A data updatedAt do save legado é inválida.' };
  }
  if (!metadata || typeof metadata.saveId !== 'string' || metadata.saveId.trim().length === 0) {
    return { success: false, reason: 'O identificador do novo save precisa ser informado.' };
  }
  if (typeof metadata.gameVersion !== 'string' || metadata.gameVersion.trim().length === 0) {
    return { success: false, reason: 'A versão do jogo precisa ser informada.' };
  }

  const updatedAt = value.updatedAt;
  const legacyState = Object.fromEntries(
    Object.entries(value).filter(([key]) => key !== 'version' && key !== 'updatedAt')
  );

  if (!isGameState(legacyState)) {
    return { success: false, reason: 'O estado legado v2 está incompleto ou contém dados inválidos.' };
  }

  // JSON cloning is safe after structural validation and guarantees that the
  // returned envelope does not share mutable nested objects with the input.
  let state: GameState;
  try {
    state = JSON.parse(JSON.stringify(legacyState)) as GameState;
  } catch {
    return { success: false, reason: 'Não foi possível copiar o estado legado.' };
  }

  const envelope: SaveEnvelope = {
    format: SAVE_FORMAT,
    formatVersion: CURRENT_SAVE_FORMAT_VERSION,
    saveId: metadata.saveId,
    createdAt: updatedAt,
    updatedAt,
    gameVersion: metadata.gameVersion,
    state
  };

  const validation = validateSaveEnvelope(envelope);
  if (!validation.valid) return { success: false, reason: validation.reason };
  return { success: true, value: validation.value };
}

export function isLegacySaveDataV2(value: unknown): value is LegacySaveDataV2 {
  if (!isRecord(value) || value.version !== 2 || !isValidDate(value.updatedAt)) return false;
  const state = Object.fromEntries(
    Object.entries(value).filter(([key]) => key !== 'version' && key !== 'updatedAt')
  );
  return isGameState(state);
}

import type { GameState } from './GameState';

export const SAVE_FORMAT = 'aposentadoria-armada-save' as const;
export const CURRENT_SAVE_FORMAT_VERSION = 1 as const;

export interface SaveEnvelope {
  format: typeof SAVE_FORMAT;
  formatVersion: number;
  saveId: string;
  createdAt: string;
  updatedAt: string;
  gameVersion: string;
  state: GameState;
}

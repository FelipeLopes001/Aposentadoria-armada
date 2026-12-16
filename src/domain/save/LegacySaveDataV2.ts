import type { GameState } from './GameState';

export interface LegacySaveDataV2 extends GameState {
  version: 2;
  updatedAt: string;
}

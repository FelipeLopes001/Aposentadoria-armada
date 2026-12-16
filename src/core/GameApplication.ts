import Phaser from 'phaser';
import { FoundationPersistenceService } from '../application/foundation/FoundationPersistenceService';
import { IndexedDbFoundationSaveRepository } from '../infrastructure/persistence/IndexedDbFoundationSaveRepository';
import { createGameConfig } from './gameConfig';

export class GameApplication {
  private game: Phaser.Game | null = null;

  mount(parent: HTMLElement): Phaser.Game {
    if (this.game) return this.game;
    const persistence = new FoundationPersistenceService(
      new IndexedDbFoundationSaveRepository()
    );
    this.game = new Phaser.Game(createGameConfig(parent, persistence));
    return this.game;
  }

  destroy(): void {
    this.game?.destroy(true);
    this.game = null;
  }
}

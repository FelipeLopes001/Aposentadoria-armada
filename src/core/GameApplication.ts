import Phaser from 'phaser';
import { FoundationPersistenceService } from '../application/foundation/FoundationPersistenceService';
import { IndexedDbFoundationSaveRepository } from '../infrastructure/persistence/IndexedDbFoundationSaveRepository';
import { IndexedDbSaveRepository } from '../infrastructure/persistence/IndexedDbSaveRepository';
import { SaveService } from '../application/save/SaveService';
import { createGameConfig } from './gameConfig';

export class GameApplication {
  private game: Phaser.Game | null = null;

  mount(parent: HTMLElement): Phaser.Game {
    if (this.game) return this.game;
    const foundationPersistence = new FoundationPersistenceService(new IndexedDbFoundationSaveRepository());
    const saveService = new SaveService(new IndexedDbSaveRepository(), { gameVersion: '0.1.0' });
    void saveService.initialize();
    this.game = new Phaser.Game(createGameConfig(parent, foundationPersistence, saveService));
    return this.game;
  }

  destroy(): void {
    this.game?.destroy(true);
    this.game = null;
  }
}

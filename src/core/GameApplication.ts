import Phaser from 'phaser';
import { createGameConfig } from './gameConfig';

export class GameApplication {
  private game: Phaser.Game | null = null;

  mount(parent: HTMLElement): Phaser.Game {
    if (this.game) return this.game;
    this.game = new Phaser.Game(createGameConfig(parent));
    return this.game;
  }

  destroy(): void {
    this.game?.destroy(true);
    this.game = null;
  }
}

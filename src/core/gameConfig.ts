import Phaser from 'phaser';
import type { FoundationPersistenceService } from '../application/foundation/FoundationPersistenceService';
import type { SaveService } from '../application/save/SaveService';
import { BootScene } from '../scenes/BootScene';
import { FoundationScene } from '../scenes/FoundationScene';
import { WorldScene } from '../scenes/WorldScene';

export function createGameConfig(
  parent: HTMLElement,
  persistence: FoundationPersistenceService,
  saveService: SaveService
): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    backgroundColor: '#17251d',
    pixelArt: true,
    roundPixels: true,
    dom: { createContainer: true },
    callbacks: {
      preBoot: game => {
        game.registry.set('foundationPersistence', persistence);
        game.registry.set('saveService', saveService);
      }
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: 1280,
      height: 720,
      min: { width: 320, height: 480 }
    },
    physics: { default: 'arcade', arcade: { debug: false } },
    scene: [BootScene, WorldScene, FoundationScene]
  };
}

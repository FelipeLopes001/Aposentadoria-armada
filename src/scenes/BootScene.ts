import Phaser from 'phaser';
import type { SaveService } from '../application/save/SaveService';
import { createDefaultGameState } from '../domain/save/createDefaultGameState';

export class BootScene extends Phaser.Scene {
  constructor() { super('BootScene'); }

  create(): void {
    if (new URLSearchParams(window.location.search).get('scene') === 'foundation') {
      this.scene.start('FoundationScene');
      return;
    }
    const saveService = this.registry.get('saveService') as SaveService | undefined;
    if (!saveService) throw new Error('SaveService não foi composto.');
    void this.openWorld(saveService);
  }

  private async openWorld(saveService: SaveService): Promise<void> {
    try {
      await saveService.initialize();
      const envelope = await saveService.load(1);
      this.scene.start('WorldScene', { state: envelope?.state ?? createDefaultGameState() });
    } catch (error) {
      console.error('Não foi possível carregar a sessão:', error);
      this.scene.start('WorldScene', { state: createDefaultGameState() });
    }
  }
}

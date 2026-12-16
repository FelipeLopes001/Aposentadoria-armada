import Phaser from 'phaser';
import type { GameState } from '../../domain/save/GameState';

const SEASONS: Record<GameState['world']['season'], string> = {
  spring: 'Primavera', summer: 'Verão', autumn: 'Outono', winter: 'Inverno'
};

export class MainHud {
  private readonly panel: Phaser.GameObjects.Rectangle;
  private readonly dateText: Phaser.GameObjects.Text;
  private readonly statusText: Phaser.GameObjects.Text;
  private readonly healthText: Phaser.GameObjects.Text;
  private readonly staminaText: Phaser.GameObjects.Text;
  private readonly moneyText: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    this.panel = scene.add.rectangle(12, 12, 248, 116, 0x1b2a20, 0.96)
      .setOrigin(0).setStrokeStyle(2, 0xd5b77d).setScrollFactor(0).setDepth(1000);
    this.dateText = scene.add.text(24, 22, '', { fontFamily: 'system-ui', fontSize: '15px', color: '#fff0c9', fontStyle: 'bold' }).setScrollFactor(0).setDepth(1001);
    this.healthText = scene.add.text(24, 48, '', { fontFamily: 'system-ui', fontSize: '13px', color: '#f4b0a4' }).setScrollFactor(0).setDepth(1001);
    this.staminaText = scene.add.text(24, 68, '', { fontFamily: 'system-ui', fontSize: '13px', color: '#e7d28b' }).setScrollFactor(0).setDepth(1001);
    this.moneyText = scene.add.text(24, 88, '', { fontFamily: 'system-ui', fontSize: '13px', color: '#b9dda4' }).setScrollFactor(0).setDepth(1001);
    this.statusText = scene.add.text(24, 111, 'Autosave: aguardando', { fontFamily: 'system-ui', fontSize: '9px', color: '#cbd5b0' }).setScrollFactor(0).setDepth(1001);
  }

  layout(width: number): void {
    const x = width >= 900 ? width - 260 : 12;
    this.panel.setPosition(x, 12);
    this.dateText.setPosition(x + 12, 22);
    this.healthText.setPosition(x + 12, 48);
    this.staminaText.setPosition(x + 12, 68);
    this.moneyText.setPosition(x + 12, 88);
    this.statusText.setPosition(x + 12, 111);
  }

  update(state: GameState, saveLabel = 'Autosave: aguardando'): void {
    const time = String(state.world.hour).padStart(2, '0') + ':' + String(state.world.minute).padStart(2, '0');
    this.dateText.setText(`Dia ${state.world.day} · ${SEASONS[state.world.season]} · ${time}`);
    this.healthText.setText(`Vida  ${Math.round(state.player.health)} / 100`);
    this.staminaText.setText(`Vigor ${Math.round(state.player.stamina)} / 100`);
    this.moneyText.setText(`Dinheiro  ${state.money.toLocaleString('pt-BR')}`);
    this.statusText.setText(saveLabel);
  }

  destroy(): void {
    this.panel.destroy(); this.dateText.destroy(); this.healthText.destroy();
    this.staminaText.destroy(); this.moneyText.destroy(); this.statusText.destroy();
  }
}

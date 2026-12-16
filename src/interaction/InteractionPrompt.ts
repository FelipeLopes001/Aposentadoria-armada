import Phaser from 'phaser';

export class InteractionPrompt {
  private readonly background: Phaser.GameObjects.Rectangle;
  private readonly label: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    this.background = scene.add.rectangle(0, 0, 260, 40, 0x1b2a20, 0.96)
      .setStrokeStyle(2, 0xd5b77d).setScrollFactor(0).setDepth(1300).setVisible(false);
    this.label = scene.add.text(0, 0, '', {
      fontFamily: 'system-ui', fontSize: '13px', color: '#fff0cf',
      padding: { x: 8, y: 6 }, align: 'center'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(1301).setVisible(false);
  }

  show(label: string, width: number, height: number): void {
    this.background.setPosition(width / 2, height - 92);
    this.label.setPosition(width / 2, height - 92).setText('E · ' + label);
    this.background.setVisible(true);
    this.label.setVisible(true);
  }

  hide(): void {
    this.background.setVisible(false);
    this.label.setVisible(false);
  }

  destroy(): void { this.background.destroy(); this.label.destroy(); }
}

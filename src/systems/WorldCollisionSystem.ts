import Phaser from 'phaser';

export class WorldCollisionSystem {
  constructor(
    private readonly scene: Phaser.Scene,
    private readonly actor: Phaser.Physics.Arcade.Sprite
  ) {}

  addBlocker(x: number, y: number, width: number, height: number): Phaser.GameObjects.Rectangle {
    const blocker = this.scene.add.rectangle(x, y, width, height, 0x000000, 0)
      .setVisible(false);
    this.scene.physics.add.existing(blocker, true);
    this.scene.physics.add.collider(this.actor, blocker);
    return blocker;
  }

  addHorizontalWall(left: number, right: number, y: number, thickness = 12): void {
    this.addBlocker((left + right) / 2, y, right - left, thickness);
  }

  addVerticalWall(x: number, top: number, bottom: number, thickness = 12): void {
    this.addBlocker(x, (top + bottom) / 2, thickness, bottom - top);
  }
}

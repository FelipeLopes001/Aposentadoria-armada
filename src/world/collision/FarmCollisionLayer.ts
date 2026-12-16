import Phaser from 'phaser';
import { TILE_SIZE, WORLD_WIDTH, WORLD_HEIGHT, FARM, CABIN, TREE_POSITIONS } from '../FarmMap';

export class FarmCollisionLayer {
  private readonly colliders: Phaser.Physics.Arcade.Collider[] = [];
  private readonly blockers: Phaser.GameObjects.Rectangle[] = [];

  constructor(private readonly scene: Phaser.Scene, private readonly actor: Phaser.Physics.Arcade.Sprite) {}

  create(): void {
    const tile = TILE_SIZE;
    const left = FARM.left * tile;
    const right = FARM.right * tile;
    const top = FARM.top * tile;
    const bottom = FARM.bottom * tile;
    this.horizontal(left, right, top, 14);
    this.horizontal(left, FARM.gateLeft * tile, bottom, 14);
    this.horizontal(FARM.gateRight * tile, right, bottom, 14);
    this.vertical(left, top, bottom, 14);
    this.vertical(right, top, bottom, 14);

    const cabinLeft = CABIN.left * tile;
    const cabinRight = CABIN.right * tile;
    const cabinTop = CABIN.top * tile;
    const cabinBottom = CABIN.bottom * tile;
    const doorLeft = (CABIN.doorX - 0.75) * tile;
    const doorRight = (CABIN.doorX + 0.75) * tile;
    this.horizontal(cabinLeft, cabinRight, cabinTop, 18);
    this.vertical(cabinLeft, cabinTop, cabinBottom, 18);
    this.vertical(cabinRight, cabinTop, cabinBottom, 18);
    this.horizontal(cabinLeft, doorLeft, cabinBottom, 18);
    this.horizontal(doorRight, cabinRight, cabinBottom, 18);

    for (const [x, y] of TREE_POSITIONS) this.block(x * tile, y * tile + 22, 22, 20);
    this.block(23 * tile, 17 * tile, 40, 36);
    this.block(30 * tile, 18 * tile, 42, 30);
    this.block(7 * tile, 18 * tile, 24, 24);

    this.scene.physics.world.setBounds(0, 0, WORLD_WIDTH * tile, WORLD_HEIGHT * tile);
    this.actor.setCollideWorldBounds(true);
  }

  destroy(): void {
    for (const collider of this.colliders) this.scene.physics.world.removeCollider(collider);
    for (const blocker of this.blockers) blocker.destroy();
    this.colliders.length = 0;
    this.blockers.length = 0;
  }

  private block(x: number, y: number, width: number, height: number): void {
    const object = this.scene.add.rectangle(x, y, width, height, 0, 0).setVisible(false);
    this.scene.physics.add.existing(object, true);
    this.colliders.push(this.scene.physics.add.collider(this.actor, object));
    this.blockers.push(object);
  }

  private horizontal(left: number, right: number, y: number, thickness: number): void {
    this.block((left + right) / 2, y, right - left, thickness);
  }

  private vertical(x: number, top: number, bottom: number, thickness: number): void {
    this.block(x, (top + bottom) / 2, thickness, bottom - top);
  }
}

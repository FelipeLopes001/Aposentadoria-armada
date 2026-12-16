import Phaser from 'phaser';
import { CABIN, FARM, TILE_SIZE, TREE_POSITIONS, WORLD_HEIGHT, WORLD_WIDTH } from './FarmMap';

const ENVIRONMENT_ASSETS = [
  'grass_tile', 'grass_variant', 'dirt_path', 'fence_section', 'gate_section',
  'cabin_body', 'cabin_roof', 'farm_tree', 'pine_tree', 'apple_tree',
  'farm_well', 'farm_mailbox', 'farm_workbench', 'farm_pickup'
] as const;

type EnvironmentAsset = typeof ENVIRONMENT_ASSETS[number];

export class FarmEnvironmentView {
  private readonly objects: Phaser.GameObjects.GameObject[] = [];

  constructor(private readonly scene: Phaser.Scene) {}

  static preload(scene: Phaser.Scene): void {
    for (const asset of ENVIRONMENT_ASSETS) {
      const root = `./assets/environment/${asset}/${asset}`;
      scene.load.atlas(asset, `${root}.png`, `${root}.json`);
      scene.load.json(`${asset}-meta`, `${root}.json`);
    }
  }

  create(): void {
    this.drawGround();
    this.drawEntrancePath();
    this.drawFence();
    this.drawCabin();
    this.drawVegetation();
    this.drawProps();
  }

  destroy(): void {
    for (const object of this.objects) object.destroy();
    this.objects.length = 0;
  }

  private drawGround(): void {
    const width = WORLD_WIDTH * TILE_SIZE;
    const height = WORLD_HEIGHT * TILE_SIZE;
    const ground = this.scene.add.tileSprite(0, 0, width, height, 'grass_tile', 'idle_s_0')
      .setOrigin(0).setDepth(0);
    this.objects.push(ground);

    for (let y = 1; y < WORLD_HEIGHT - 1; y += 1) {
      for (let x = 1; x < WORLD_WIDTH - 1; x += 1) {
        if ((x * 13 + y * 7) % 11 !== 0) continue;
        const detail = this.scene.add.image(
          x * TILE_SIZE + TILE_SIZE / 2,
          y * TILE_SIZE + TILE_SIZE / 2,
          'grass_variant',
          'idle_s_0'
        ).setDepth(1);
        this.objects.push(detail);
      }
    }
  }

  private drawEntrancePath(): void {
    const path = this.scene.add.tileSprite(
      25.8 * TILE_SIZE - 2 * TILE_SIZE,
      30.7 * TILE_SIZE - 1.5 * TILE_SIZE,
      4 * TILE_SIZE,
      3 * TILE_SIZE,
      'dirt_path',
      'idle_s_0'
    ).setOrigin(0).setDepth(2);
    this.objects.push(path);
  }

  private drawFence(): void {
    const top = FARM.top * TILE_SIZE;
    const bottom = FARM.bottom * TILE_SIZE;
    for (let x = FARM.left; x < FARM.right; x += 2) {
      this.place('fence_section', (x + 1) * TILE_SIZE, top, 64, 64, top + 10);
      if (x + 2 <= FARM.gateLeft || x >= FARM.gateRight) {
        this.place('fence_section', (x + 1) * TILE_SIZE, bottom, 64, 64, bottom + 10);
      } else if (x < FARM.gateLeft) {
        this.place('fence_section', (x + 1) * TILE_SIZE, bottom, 64, 64, bottom + 10);
      }
    }
    for (let y = FARM.top; y < FARM.bottom; y += 2) {
      this.place('fence_section', FARM.left * TILE_SIZE, (y + 1) * TILE_SIZE, 64, 64,
        (y + 1) * TILE_SIZE + 10, Math.PI / 2);
      this.place('fence_section', FARM.right * TILE_SIZE, (y + 1) * TILE_SIZE, 64, 64,
        (y + 1) * TILE_SIZE + 10, Math.PI / 2);
    }

    // O portão aparece aberto para o lado de dentro; a passagem continua livre como na camada de colisão.
    this.place('gate_section', (FARM.gateLeft + 0.25) * TILE_SIZE, bottom - 18, 64, 64,
      bottom + 12, Math.PI / 2);
  }

  private drawCabin(): void {
    const centerX = (CABIN.left + CABIN.right) * TILE_SIZE / 2;
    const centerY = (CABIN.top + CABIN.bottom) * TILE_SIZE / 2;
    const body = this.scene.add.image(centerX, centerY, 'cabin_body', 'idle_s_0')
      .setOrigin(0.5, 0.5).setDisplaySize(
        (CABIN.right - CABIN.left) * TILE_SIZE,
        (CABIN.bottom - CABIN.top) * TILE_SIZE
      ).setDepth(centerY + 4);
    this.objects.push(body);

    const roof = this.scene.add.image(centerX, CABIN.top * TILE_SIZE + 30, 'cabin_roof', 'idle_s_0')
      .setOrigin(0.5, 0.5).setDisplaySize(
        (CABIN.right - CABIN.left + 1.2) * TILE_SIZE,
        190
      ).setDepth(centerY + 20);
    this.objects.push(roof);
  }

  private drawVegetation(): void {
    for (const [tileX, tileY, kind] of TREE_POSITIONS) {
      const asset: EnvironmentAsset = kind === 'pine'
        ? 'pine_tree'
        : kind === 'apple-tree' ? 'apple_tree' : 'farm_tree';
      this.place(asset, tileX * TILE_SIZE, tileY * TILE_SIZE + 22, 88, 96,
        tileY * TILE_SIZE + 28);
    }
  }

  private drawProps(): void {
    this.place('farm_pickup', 36 * TILE_SIZE, 11 * TILE_SIZE, 122, 88, 11 * TILE_SIZE + 30);
    this.place('farm_well', 23 * TILE_SIZE, 17 * TILE_SIZE, 62, 62, 17 * TILE_SIZE + 20);
    this.place('farm_mailbox', 7 * TILE_SIZE, 18 * TILE_SIZE, 38, 48, 18 * TILE_SIZE + 20);
    this.place('farm_workbench', 30 * TILE_SIZE, 18 * TILE_SIZE, 62, 48, 18 * TILE_SIZE + 20);
  }

  private place(
    asset: EnvironmentAsset,
    x: number,
    y: number,
    width: number,
    height: number,
    depth: number,
    rotation = 0
  ): void {
    const meta = this.scene.cache.json.get(`${asset}-meta`) as {
      spritekiln?: { frame_size?: number; pivot?: { x: number; y: number } };
    } | undefined;
    const frameSize = meta?.spritekiln?.frame_size ?? 64;
    const pivot = meta?.spritekiln?.pivot ?? { x: frameSize / 2, y: frameSize - 8 };
    const image = this.scene.add.image(x, y, asset, 'idle_s_0')
      .setOrigin(pivot.x / frameSize, pivot.y / frameSize)
      .setDisplaySize(width, height)
      .setRotation(rotation)
      .setDepth(depth);
    this.objects.push(image);
  }
}

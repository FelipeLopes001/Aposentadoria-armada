import Phaser from 'phaser';
import { CABIN, FARM, TILE_SIZE, TREE_POSITIONS, WORLD_HEIGHT, WORLD_WIDTH } from './FarmMap';

const ENVIRONMENT_ASSETS = [
  'grass_tile', 'grass_variant', 'dirt_path', 'fence_section', 'gate_section',
  'cabin_body', 'cabin_roof', 'farm_tree', 'pine_tree', 'apple_tree',
  'farm_well', 'farm_mailbox', 'farm_workbench', 'farm_pickup',
  'terrain_mound', 'rock_cluster', 'grass_tuft'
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

  create(): number {
    for (const asset of ENVIRONMENT_ASSETS) {
      if (!this.scene.textures.exists(asset) || !this.scene.textures.get(asset).has('idle_s_0')) {
        throw new Error(`Sprite de ambiente ausente ou sem frame idle_s_0: ${asset}`);
      }
    }
    this.drawGround();
    this.drawTerrainRelief();
    this.drawEntrancePath();
    this.drawFence();
    this.drawCabin();
    this.drawVegetation();
    this.drawScatteredDetails();
    this.drawProps();
    return ENVIRONMENT_ASSETS.length;
  }

  destroy(): void {
    for (const object of this.objects) object.destroy();
    this.objects.length = 0;
  }

  private drawGround(): void {
    const width = WORLD_WIDTH * TILE_SIZE;
    const height = WORLD_HEIGHT * TILE_SIZE;
    const underlay = this.scene.add.rectangle(0, 0, width, height, 0x71935a).setOrigin(0).setDepth(-1);
    this.objects.push(underlay);
    const ground = this.scene.add.tileSprite(0, 0, width, height, 'grass_tile', 'idle_s_0')
      .setOrigin(0).setTileScale(32 / 48).setDepth(0);
    this.objects.push(ground);

    for (let y = 1; y < WORLD_HEIGHT - 1; y += 1) {
      for (let x = 1; x < WORLD_WIDTH - 1; x += 1) {
        if ((x * 13 + y * 7) % 11 !== 0) continue;
        const detail = this.scene.add.image(
          x * TILE_SIZE + TILE_SIZE / 2,
          y * TILE_SIZE + TILE_SIZE / 2,
          'grass_variant',
          'idle_s_0'
        ).setDisplaySize(32, 32).setDepth(1);
        this.objects.push(detail);
      }
    }
  }

  /** Relevo puramente visual: não altera navegação nem a camada de colisão. */
  private drawTerrainRelief(): void {
    const mounds: ReadonlyArray<readonly [number, number, number, number]> = [
      [13.2, 24.0, 92, 68], [34.0, 7.8, 88, 66], [46.0, 18.5, 82, 64]
    ];
    for (const [x, y, width, height] of mounds) {
      this.place('terrain_mound', x * TILE_SIZE, y * TILE_SIZE, width, height,
        y * TILE_SIZE + 18);
    }
  }

  /** Pedras e capim ficam nas bordas, fora do caminho e dos pontos de interação. */
  private drawScatteredDetails(): void {
    const rocks: ReadonlyArray<readonly [number, number, number]> = [
      [7.2, 13.0, 46], [20.8, 25.0, 42], [38.5, 22.5, 48],
      [45.2, 12.2, 42], [11.0, 29.0, 40], [31.8, 8.0, 38]
    ];
    for (const [x, y, size] of rocks) {
      this.place('rock_cluster', x * TILE_SIZE, y * TILE_SIZE, size, size * 0.78,
        y * TILE_SIZE + 12);
    }

    const tufts: ReadonlyArray<readonly [number, number]> = [
      [6.5, 9.5], [8.8, 21.0], [21.8, 11.0], [28.8, 25.8],
      [36.8, 29.0], [42.0, 16.0], [46.0, 23.0], [16.0, 27.5],
      [33.0, 6.5], [5.8, 24.0], [40.0, 9.5], [25.5, 27.5]
    ];
    for (const [x, y] of tufts) {
      this.place('grass_tuft', x * TILE_SIZE, y * TILE_SIZE, 28, 34,
        y * TILE_SIZE + 8);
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
    ).setOrigin(0).setTileScale(32 / 48).setDepth(2);
    this.objects.push(path);
  }

  private drawFence(): void {
    const top = FARM.top * TILE_SIZE;
    const bottom = FARM.bottom * TILE_SIZE;
    this.drawHorizontalFence(FARM.left, FARM.right, top);
    this.drawHorizontalFence(FARM.left, FARM.gateLeft, bottom);
    this.drawHorizontalFence(FARM.gateRight, FARM.right, bottom);
    this.drawVerticalFence(FARM.left, FARM.top, FARM.bottom);
    this.drawVerticalFence(FARM.right, FARM.top, FARM.bottom);

    // O portão aparece aberto para o lado de dentro; a passagem continua livre como na camada de colisão.
    this.place('gate_section', (FARM.gateLeft + 0.25) * TILE_SIZE, bottom - 18, 64, 64,
      bottom + 12, Math.PI / 2);
  }

  private drawHorizontalFence(start: number, end: number, y: number): void {
    for (let x = start; x < end; x += 2) {
      const span = Math.min(2, end - x);
      const width = span * TILE_SIZE;
      this.place('fence_section', (x + span / 2) * TILE_SIZE, y, width, 64, y + 10);
    }
  }

  private drawVerticalFence(x: number, start: number, end: number): void {
    for (let y = start; y < end; y += 2) {
      const span = Math.min(2, end - y);
      const height = span * TILE_SIZE;
      this.place('fence_section', x * TILE_SIZE, (y + span / 2) * TILE_SIZE, 64, height,
        (y + span / 2) * TILE_SIZE + 10, Math.PI / 2);
    }
  }

  private drawCabin(): void {
    const centerX = (CABIN.left + CABIN.right) * TILE_SIZE / 2;
    const centerY = (CABIN.top + CABIN.bottom) * TILE_SIZE / 2;
    const cabinWidth = (CABIN.right - CABIN.left) * TILE_SIZE;
    const cabinHeight = (CABIN.bottom - CABIN.top) * TILE_SIZE;

    // Each cabin piece is anchored by its SpriteKiln ground pivot, not by
    // the center of its transparent 128x128 canvas. The roof anchor is lower
    // than its previous placement so its eaves overlap the wall cap.
    const bodyMeta = this.scene.cache.json.get('cabin_body-meta') as {
      spritekiln?: { frame_size?: number; pivot?: { x: number; y: number } };
    } | undefined;
    const bodyFrame = bodyMeta?.spritekiln?.frame_size ?? 128;
    const bodyPivotY = bodyMeta?.spritekiln?.pivot?.y ?? 90;
    const bodyAnchorY = centerY + (bodyPivotY / bodyFrame - 0.5) * cabinHeight;

    this.place('cabin_body', centerX, bodyAnchorY, cabinWidth, cabinHeight, centerY + 4);

    // The roof uses its own exported pivot and a deliberate 48-world-pixel
    // downward adjustment to close the visible gap without changing footprint.
    const roofMeta = this.scene.cache.json.get('cabin_roof-meta') as {
      spritekiln?: { frame_size?: number; pivot?: { x: number; y: number } };
    } | undefined;
    const roofFrame = roofMeta?.spritekiln?.frame_size ?? 128;
    const roofPivotY = roofMeta?.spritekiln?.pivot?.y ?? 95.52;
    const roofHeight = 190;
    const previousVisualCenterY = CABIN.top * TILE_SIZE + 30;
    const roofAnchorY = previousVisualCenterY
      + (roofPivotY / roofFrame - 0.5) * roofHeight
      + 48;

    this.place(
      'cabin_roof',
      centerX,
      roofAnchorY,
      cabinWidth + 1.2 * TILE_SIZE,
      roofHeight,
      centerY + 20
    );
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

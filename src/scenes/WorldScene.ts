import Phaser from 'phaser';
import type { SaveService } from '../application/save/SaveService';
import type { GameState } from '../domain/save/GameState';
import { createDefaultGameState } from '../domain/save/createDefaultGameState';
import { PlayerController } from '../character/PlayerController';
import { PlayerView } from '../character/PlayerView';
import { PlayerInputAdapter } from '../platform/input/PlayerInputAdapter';
import { FarmCollisionLayer } from '../world/collision/FarmCollisionLayer';
import { TILE_SIZE, WORLD_WIDTH, WORLD_HEIGHT } from '../world/FarmMap';

export class WorldScene extends Phaser.Scene {
  private saveService!: SaveService;
  private state!: GameState;
  private playerView!: PlayerView;
  private controller!: PlayerController;
  private playerInput!: PlayerInputAdapter;
  private collisionLayer!: FarmCollisionLayer;
  private saveEvent?: Phaser.Time.TimerEvent;
  private dirty = false;
  private saving: Promise<unknown> = Promise.resolve();

  constructor() { super('WorldScene'); }

  preload(): void {
    this.load.atlas('protagonist', '/assets/characters/protagonist/protagonist.png',
      '/assets/characters/protagonist/protagonist.json');
  }

  create(data: { state?: GameState } = {}): void {
    this.saveService = this.registry.get('saveService') as SaveService;
    this.state = data.state ?? createDefaultGameState();
    this.createWorld();
    this.playerView = new PlayerView(this, this.state.player.x, this.state.player.y);
    this.controller = new PlayerController(
      this.playerView, this.playerView.sprite.body as Phaser.Physics.Arcade.Body, this.state.player.facing
    );
    this.cameras.main.setBounds(0, 0, 2048, 1536);
    this.cameras.main.startFollow(this.playerView.sprite, true, 0.12, 0.12);
    this.physics.world.setBounds(0, 0, 2048, 1536);
    this.playerInput = new PlayerInputAdapter(this);
    this.saveEvent = this.time.addEvent({ delay: 30_000, loop: true, callback: () => void this.persist() });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
    this.game.events.emit('world-ready');
  }

  update(): void {
    const frame = this.playerInput.readFrame(this.playerView.sprite.x, this.playerView.sprite.y);
    const motion = this.controller.update(frame.movement);
    const body = this.playerView.sprite.body as Phaser.Physics.Arcade.Body;
    if (body.velocity.length() > 0) {
      this.state.player.x = this.playerView.sprite.x;
      this.state.player.y = this.playerView.sprite.y;
      this.state.player.facing = motion.persistedFacing;
      this.dirty = true;
    }
    if (frame.selectedSlot !== null && frame.selectedSlot > 0) {
      const tools = ['hand', 'hoe', 'watering-can', 'axe', 'pickaxe', 'sword', 'seed-bag'];
      const selected = tools[frame.selectedSlot - 1];
      if (selected) this.state.selectedTool = selected;
      this.game.events.emit('hotbar-selection-changed', frame.selectedSlot);
    }
    if (frame.interactionPressed) this.game.events.emit('world-interaction-requested');
  }

  private createWorld(): void {
    const width = WORLD_WIDTH * TILE_SIZE;
    const height = WORLD_HEIGHT * TILE_SIZE;
    this.add.rectangle(0, 0, width, height, 0x34543a).setOrigin(0);
    this.add.rectangle(width / 2, height / 2, 42 * TILE_SIZE, 25 * TILE_SIZE, 0x66834d).setStrokeStyle(8, 0xc1a36b);
    this.add.rectangle(width / 2, height / 2, 900, 680, 0x77965b).setStrokeStyle(4, 0x9dbb78);
    this.add.text(40, 40, 'APOSENTADORIA ARMADA', {
      fontFamily: 'system-ui', fontSize: '20px', color: '#fff0cf',
      backgroundColor: '#263b2c', padding: { x: 10, y: 7 }
    }).setScrollFactor(0).setDepth(10000);
  }

  private handleResize(): void {
    const width = this.scale.width;
    const height = this.scale.height;
    const zoom = Math.min(1.2, Math.max(0.72, Math.min(width / 1050, height / 700)));
    this.cameras.main.setZoom(zoom);
  }

  private async persist(): Promise<void> {
    if (!this.dirty || !this.saveService) return;
    this.dirty = false;
    const snapshot = structuredClone(this.state);
    this.saving = this.saving.then(() => this.saveService.save(1, snapshot));
    try { await this.saving; }
    catch (error) {
      this.dirty = true;
      console.error('Falha ao salvar a sessão:', error);
    }
  }

  private shutdown(): void {
    this.saveEvent?.remove(false);
    this.scale.off('resize', this.handleResize, this);
    this.collisionLayer?.destroy();
    this.controller?.stop();
    this.playerInput?.destroy();
    this.playerView?.destroy();
    void this.persist();
  }
}

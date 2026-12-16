import Phaser from 'phaser';
import type { SaveService } from '../application/save/SaveService';
import type { GameState } from '../domain/save/GameState';
import { createDefaultGameState } from '../domain/save/createDefaultGameState';
import { PlayerController } from '../character/PlayerController';
import { PlayerView } from '../character/PlayerView';

export class WorldScene extends Phaser.Scene {
  private saveService!: SaveService;
  private state!: GameState;
  private playerView!: PlayerView;
  private controller!: PlayerController;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private saveEvent?: Phaser.Time.TimerEvent;
  private dirty = false;
  private saving: Promise<unknown> = Promise.resolve();

  constructor() { super('WorldScene'); }

  preload(): void {
    this.load.atlas(
      'protagonist',
      '/assets/characters/protagonist/protagonist.png',
      '/assets/characters/protagonist/protagonist.json'
    );
  }

  create(data: { state?: GameState } = {}): void {
    this.saveService = this.registry.get('saveService') as SaveService;
    this.state = data.state ?? createDefaultGameState();
    this.createWorld();
    this.playerView = new PlayerView(this, this.state.player.x, this.state.player.y);
    this.controller = new PlayerController(
      this.playerView,
      this.playerView.sprite.body as Phaser.Physics.Arcade.Body,
      this.state.player.facing
    );
    this.cameras.main.setBounds(0, 0, 2048, 1536);
    this.cameras.main.startFollow(this.playerView.sprite, true, 0.12, 0.12);
    this.cameras.main.setZoom(1);
    this.physics.world.setBounds(0, 0, 2048, 1536);
    const keyboard = this.input.keyboard;
    if (!keyboard) throw new Error('Teclado não disponível.');
    this.cursors = keyboard.createCursorKeys();
    this.keys = keyboard.addKeys('W,A,S,D') as Record<string, Phaser.Input.Keyboard.Key>;
    this.saveEvent = this.time.addEvent({ delay: 30_000, loop: true, callback: () => void this.persist() });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
    this.game.events.emit('world-ready');
  }

  update(): void {
    const intent = {
      x: Number(this.cursors.right.isDown || this.keys.D.isDown) - Number(this.cursors.left.isDown || this.keys.A.isDown),
      y: Number(this.cursors.down.isDown || this.keys.S.isDown) - Number(this.cursors.up.isDown || this.keys.W.isDown)
    };
    const motion = this.controller.update(intent);
    const body = this.playerView.sprite.body as Phaser.Physics.Arcade.Body;
    if (body.velocity.length() > 0) {
      this.state.player.x = this.playerView.sprite.x;
      this.state.player.y = this.playerView.sprite.y;
      this.state.player.facing = motion.persistedFacing;
      this.dirty = true;
    }
  }

  private createWorld(): void {
    this.add.rectangle(0, 0, 2048, 1536, 0x34543a).setOrigin(0);
    this.add.rectangle(1024, 768, 1500, 1080, 0x66834d).setStrokeStyle(8, 0xc1a36b);
    this.add.rectangle(1024, 768, 900, 680, 0x77965b).setStrokeStyle(4, 0x9dbb78);
    this.add.text(40, 40, 'APOSENTADORIA ARMADA', {
      fontFamily: 'system-ui', fontSize: '20px', color: '#fff0cf',
      backgroundColor: '#263b2c', padding: { x: 10, y: 7 }
    }).setScrollFactor(0).setDepth(10000);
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
    this.controller?.stop();
    this.playerView?.destroy();
    void this.persist();
    this.input.keyboard?.removeAllKeys();
  }
}

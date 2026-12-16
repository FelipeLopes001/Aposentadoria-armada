import Phaser from 'phaser';
import type { SaveService } from '../application/save/SaveService';
import type { GameState } from '../domain/save/GameState';
import { createDefaultGameState } from '../domain/save/createDefaultGameState';
import { PlayerController } from '../character/PlayerController';
import { PlayerView } from '../character/PlayerView';
import { PlayerInputAdapter } from '../platform/input/PlayerInputAdapter';
import { FarmCollisionLayer } from '../world/collision/FarmCollisionLayer';
import { TILE_SIZE, WORLD_WIDTH, WORLD_HEIGHT } from '../world/FarmMap';
import { MainHud } from '../ui/hud/MainHud';
import { Quickbar } from '../ui/hotbar/Quickbar';
import { InventoryPanel } from '../ui/inventory/InventoryPanel';
import { InteractionSystem, type InteractionTarget } from '../domain/interaction/InteractionSystem';
import { InteractionPrompt } from '../interaction/InteractionPrompt';

export class WorldScene extends Phaser.Scene {
  private saveService!: SaveService;
  private state!: GameState;
  private playerView!: PlayerView;
  private controller!: PlayerController;
  private playerInput!: PlayerInputAdapter;
  private collisionLayer!: FarmCollisionLayer;
  private hud!: MainHud;
  private quickbar!: Quickbar;
  private inventory!: InventoryPanel;
  private interactionSystem!: InteractionSystem;
  private interactionPrompt!: InteractionPrompt;
  private saveEvent?: Phaser.Time.TimerEvent;
  private dirty = false;
  private saveLabel = 'Autosave: aguardando';
  private saving: Promise<unknown> = Promise.resolve();

  constructor() { super('WorldScene'); }

  preload(): void {
    this.load.atlas('protagonist', './assets/characters/protagonist/protagonist.png',
      './assets/characters/protagonist/protagonist.json');
  }

  create(data: { state?: GameState } = {}): void {
    this.saveService = this.registry.get('saveService') as SaveService;
    this.state = data.state ?? createDefaultGameState();
    this.createWorld();
    this.playerView = new PlayerView(this, this.state.player.x, this.state.player.y);
    this.controller = new PlayerController(
      this.playerView, this.playerView.sprite.body as Phaser.Physics.Arcade.Body, this.state.player.facing
    );
    const worldWidth = WORLD_WIDTH * TILE_SIZE;
    const worldHeight = WORLD_HEIGHT * TILE_SIZE;
    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);
    this.cameras.main.startFollow(this.playerView.sprite, true, 0.12, 0.12);
    this.physics.world.setBounds(0, 0, worldWidth, worldHeight);
    this.collisionLayer = new FarmCollisionLayer(this, this.playerView.sprite);
    this.collisionLayer.create();
    this.playerInput = new PlayerInputAdapter(this);
    this.hud = new MainHud(this);
    this.quickbar = new Quickbar(this, this.state.selectedTool,
      tool => { this.state.selectedTool = tool; this.dirty = true; void this.persist(); },
      () => this.toggleInventory());
    this.inventory = new InventoryPanel(this);
    this.interactionSystem = new InteractionSystem();
    this.interactionPrompt = new InteractionPrompt(this);
    this.scale.on('resize', this.handleResize, this);
    this.handleResize();
    this.saveEvent = this.time.addEvent({ delay: 30_000, loop: true, callback: () => void this.persist() });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
    this.game.events.emit('world-ready');
  }

  update(): void {
    this.game.canvas.dataset.playerX = this.playerView.sprite.x.toFixed(1);
    this.game.canvas.dataset.playerY = this.playerView.sprite.y.toFixed(1);
    this.game.canvas.dataset.playerAnimation = this.playerView.sprite.anims.currentAnim?.key ?? 'none';
    this.game.canvas.dataset.cameraX = this.cameras.main.scrollX.toFixed(1);
    this.game.canvas.dataset.cameraY = this.cameras.main.scrollY.toFixed(1);
    this.game.canvas.dataset.cameraZoom = this.cameras.main.zoom.toFixed(3);
    this.game.canvas.dataset.worldDay = String(this.state.world.day);
    this.game.canvas.dataset.worldSeason = this.state.world.season;
    this.game.canvas.dataset.worldTime = String(this.state.world.hour).padStart(2, '0') + ':' + String(this.state.world.minute).padStart(2, '0');
    this.game.canvas.dataset.money = String(this.state.money);
    this.game.canvas.dataset.health = String(this.state.player.health);
    this.game.canvas.dataset.stamina = String(this.state.player.stamina);
    this.game.canvas.dataset.saveStatus = this.saveLabel;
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
      this.quickbar.selectIndex(frame.selectedSlot - 1);
      const tools = ['hand', 'hoe', 'watering-can', 'axe', 'pickaxe', 'sword', 'seed-bag'];
      const selected = tools[frame.selectedSlot - 1];
      if (selected) this.state.selectedTool = selected;
      this.game.events.emit('hotbar-selection-changed', frame.selectedSlot);
    }
    if (frame.inventoryPressed) this.toggleInventory();
    if (frame.hotbarDelta !== 0) {
      const count = 7;
      const current = this.quickbar.getSelectedIndex();
      this.quickbar.selectIndex((current + frame.hotbarDelta + count) % count);
    }
    const nearby = this.interactionSystem.findNearest(this.playerView.sprite.x, this.playerView.sprite.y);
    if (nearby) this.interactionPrompt.show(nearby.label, this.scale.width, this.scale.height);
    else this.interactionPrompt.hide();
    if (frame.interactionPressed && nearby) this.game.events.emit('world-interaction-requested', nearby.id);
    this.hud.update(this.state, this.saveLabel);
  }

  private createWorld(): void {
    const width = WORLD_WIDTH * TILE_SIZE;
    const height = WORLD_HEIGHT * TILE_SIZE;
    this.add.rectangle(0, 0, width, height, 0x34543a).setOrigin(0);
    this.add.rectangle(width / 2, height / 2, 42 * TILE_SIZE, 25 * TILE_SIZE, 0x66834d).setStrokeStyle(8, 0xc1a36b);
    this.add.rectangle(width / 2, height / 2, 900, 680, 0x77965b).setStrokeStyle(4, 0x9dbb78);
  }

  private handleResize(): void {
    const width = this.scale.width;
    const height = this.scale.height;
    const worldWidth = WORLD_WIDTH * TILE_SIZE;
    const worldHeight = WORLD_HEIGHT * TILE_SIZE;
    const minimumZoom = Math.max(width / worldWidth, height / worldHeight);
    const preferredZoom = Math.min(width / 1050, height / 700);
    const zoom = Math.min(1.2, Math.max(minimumZoom, preferredZoom));
    this.cameras.main.setZoom(zoom);
    this.quickbar?.layout(width, height);
    this.inventory?.layout(width, height);
  }

  registerInteractionTarget(target: InteractionTarget): void {
    this.interactionSystem.register(target);
  }

  unregisterInteractionTarget(id: string): void {
    this.interactionSystem.unregister(id);
  }

  private toggleInventory(): void {
    if (this.inventory.isOpen()) this.inventory.close();
    else this.inventory.open(this.state);
    this.playerInput.setUiCaptured(this.inventory.isOpen());
  }

  private async persist(updateHud = true): Promise<void> {
    if (!this.dirty || !this.saveService) return;
    this.dirty = false;
    const snapshot = structuredClone(this.state);
    this.saveLabel = 'Salvando…';
    if (updateHud) this.hud?.update(this.state, this.saveLabel);
    this.saving = this.saving.then(() => this.saveService.save(1, snapshot));
    try {
      await this.saving;
      this.saveLabel = 'Salvo às ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    } catch (error) {
      this.dirty = true;
      this.saveLabel = 'Falha ao salvar';
      console.error('Falha ao salvar a sessão:', error);
    }
    if (updateHud) this.hud?.update(this.state, this.saveLabel);
  }

  private shutdown(): void {
    this.saveEvent?.remove(false);
    this.scale.off('resize', this.handleResize, this);
    this.collisionLayer?.destroy();
    this.hud?.destroy();
    this.quickbar?.destroy();
    this.inventory?.destroy();
    this.interactionPrompt?.destroy();
    this.interactionSystem?.clear();
    this.controller?.stop();
    this.playerInput?.destroy();
    this.playerView?.destroy();
    void this.persist(false);
  }
}

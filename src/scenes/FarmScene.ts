import Phaser from 'phaser';
import type { GameState } from '../domain/save/GameState';
import { createDefaultGameState } from '../domain/save/createDefaultGameState';
import type { SaveService } from '../application/save/SaveService';
import { TOOLS, type ToolId } from '../data/tools';
import { WorldCollisionSystem } from '../systems/WorldCollisionSystem';
import { TILE_SIZE as TILE, WORLD_WIDTH, WORLD_HEIGHT, FARM, CABIN, TREE_POSITIONS } from '../world/FarmMap';

type Facing = 'up' | 'down' | 'left' | 'right';

const ATLAS_FRAMES = [
  'grass','grass-flower','dirt','tilled','watered','path','water','stone',
  'fence-h','fence-v','gate','wall','floor','roof','door','window',
  'cabin','pine','apple-tree','tree','stump','rock','bush','bush2',
  'sunflower','flower-red','flower-blue','flower-white','sprouts','wheat','pumpkin','berries',
  'hero-down','hero-up','hero-left','hero-right','truck','chest','workbench','mailbox',
  'watering-can','hoe','axe','pickaxe','sword','seed-bag','crate','lantern',
  'bed','stove','table','chair','rug','shelf','barrel','well',
  'interior-wall','interior-floor','interior-door','interior-window','flowerpot','basket','sign','stump2'
];

export class FarmScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private truck!: Phaser.GameObjects.Image;
  private isDriving = false;
  private fuel = 100;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private facing: Facing = 'down';
  private selectedTool: ToolId = 'hand';
  private day = 1;
  private season: GameState['world']['season'] = 'spring';
  private hour = 7;
  private minute = 0;
  private clockAccumulator = 0;
  private tilled = new Set<string>();
  private watered = new Set<string>();
  private crops: Record<string, { plantId: string; plantedDay: number; growth: number }> = {};
  private inventory: Record<string, number> = { turnip_seed: 8, turnip: 0, wood: 0, stone: 0, herb: 0, slime_gel: 0 };
  private money = 250;
  private clockText!: Phaser.GameObjects.Text;
  private saveStatusText!: Phaser.GameObjects.Text;
  private autoEnterHouse = false;
  private hintText!: Phaser.GameObjects.Text;
  private quickbar!: Phaser.GameObjects.DOMElement;
  private shopPanel?: Phaser.GameObjects.DOMElement;
  private moveTarget: { x: number; y: number } | null = null;
  private lastSave = 0;
  private obstacles!: WorldCollisionSystem;
  private saveService!: SaveService;
  private saveReady = false;

  constructor() { super('FarmScene'); }

  preload(): void {
    this.load.image('farm-atlas-image', 'assets/farm-atlas.svg');
  }

  create(): void {
    this.registerAtlasFrames();
    this.cameras.main.setBackgroundColor('#6b9f50');
    this.drawWorld();
    this.createPlayer();
    this.obstacles = new WorldCollisionSystem(this, this.player);
    this.createWorldCollisions();
    this.createHud();
    this.setupInput();
    this.saveService = this.registry.get('saveService') as SaveService;
    void this.loadGame();
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setZoom(Math.min(1.25, Math.max(0.82, this.scale.width / 1050)));
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH * TILE, WORLD_HEIGHT * TILE);
    this.physics.world.setBounds(0, 0, WORLD_WIDTH * TILE, WORLD_HEIGHT * TILE);
    this.scale.on('resize', (size: Phaser.Structs.Size) => {
      this.cameras.main.setZoom(Math.min(1.25, Math.max(0.82, size.width / 1050)));
      this.layoutHud();
    });
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.saveReady) return;
      const worldX = pointer.worldX;
      const worldY = pointer.worldY;
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, worldX, worldY);
      const doorX = CABIN.doorX * TILE;
      const doorY = CABIN.doorY * TILE + 8;
      if (Phaser.Math.Distance.Between(worldX, worldY, 36 * TILE, 11 * TILE) < 70 && distance < 115) {
        this.toggleVehicle();
      } else if (distance <= 68) {
        this.handleWorldAction(worldX, worldY);
      } else if (Phaser.Math.Distance.Between(worldX, worldY, doorX, doorY) < 128) {
        this.autoEnterHouse = true;
        this.moveTarget = { x: doorX, y: doorY + 32 };
      } else {
        this.autoEnterHouse = false;
        this.moveTarget = { x: worldX, y: worldY };
      }
    });
    this.events.on(Phaser.Scenes.Events.RESUME, () => { void this.loadGame().then(() => this.collectForestLoot()); });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.saveGame());
    this.showHint('Bem-vindo à fazenda. Toque no chão para andar e aproxime-se da porta para entrar.');
  }

  private registerAtlasFrames(): void {
    const texture = this.textures.get('farm-atlas-image');
    ATLAS_FRAMES.forEach((name, index) => {
      if (!texture.has(name)) texture.add(name, 0, (index % 8) * 64, Math.floor(index / 8) * 64, 64, 64);
    });
  }

  private drawWorld(): void {
    const width = WORLD_WIDTH * TILE;
    const height = WORLD_HEIGHT * TILE;
    this.add.rectangle(0, 0, width, height, 0x78ad5d).setOrigin(0);
    for (let y = 0; y < WORLD_HEIGHT; y += 2) {
      for (let x = 0; x < WORLD_WIDTH; x += 2) {
        if ((x * 13 + y * 7) % 5 === 0) {
          this.add.image(x * TILE + TILE, y * TILE + TILE, 'farm-atlas-image', 'grass-flower')
            .setDisplaySize(28, 28).setAlpha(0.72).setDepth(1);
        }
      }
    }

    this.drawFence();
    this.drawCabin();
    this.drawTreesAndObjects();
    this.add.image(25.8 * TILE, 30.7 * TILE, 'farm-atlas-image', 'path')
      .setDisplaySize(4 * TILE, 3 * TILE).setDepth(2);
    this.add.image(26 * TILE, 30.5 * TILE, 'farm-atlas-image', 'gate')
      .setDisplaySize(3 * TILE, TILE).setDepth(8);
    this.add.image(26 * TILE, 32.5 * TILE, 'farm-atlas-image', 'sign')
      .setDisplaySize(42, 52).setDepth(8);
  }

  private drawFence(): void {
    for (let x = FARM.left; x < FARM.right; x++) {
      this.add.image((x + 0.5) * TILE, FARM.top * TILE, 'farm-atlas-image', 'fence-h')
        .setDisplaySize(TILE, TILE).setDepth(10);
      if (x < FARM.gateLeft || x >= FARM.gateRight) {
        this.add.image((x + 0.5) * TILE, FARM.bottom * TILE, 'farm-atlas-image', 'fence-h')
          .setDisplaySize(TILE, TILE).setDepth(10);
      }
    }
    for (let y = FARM.top; y <= FARM.bottom; y++) {
      this.add.image(FARM.left * TILE, (y + 0.5) * TILE, 'farm-atlas-image', 'fence-v')
        .setDisplaySize(TILE, TILE).setDepth(10);
      this.add.image(FARM.right * TILE, (y + 0.5) * TILE, 'farm-atlas-image', 'fence-v')
        .setDisplaySize(TILE, TILE).setDepth(10);
    }
  }

  private drawCabin(): void {
    const x = CABIN.left * TILE;
    const y = CABIN.top * TILE;
    const width = (CABIN.right - CABIN.left) * TILE;
    const height = (CABIN.bottom - CABIN.top) * TILE;
    const g = this.add.graphics().setDepth(7);
    g.fillStyle(0x5d3b2b, 1);
    g.fillRect(x + 5, y + 38, width - 10, height - 38);
    g.fillStyle(0xe1c18e, 1);
    g.fillRect(x + 15, y + 52, width - 30, height - 57);
    g.lineStyle(5, 0x765039, 1);
    g.strokeRect(x + 15, y + 52, width - 30, height - 57);
    g.fillStyle(0x9e4e39, 1);
    g.fillTriangle(x - 15, y + 48, x + width / 2, y - 40, x + width + 15, y + 48);
    g.lineStyle(5, 0x62362e, 1);
    g.lineBetween(x - 15, y + 48, x + width / 2, y - 40);
    g.lineBetween(x + width / 2, y - 40, x + width + 15, y + 48);
    g.lineStyle(2, 0xd7835d, 0.9);
    for (let row = 0; row < 3; row++) {
      const yy = y + 14 + row * 15;
      g.lineBetween(x + 18 + row * 5, yy, x + width - 18 - row * 5, yy);
    }
    g.fillStyle(0x77b6c3, 1);
    g.fillRect(x + 34, y + 78, 48, 42);
    g.fillRect(x + width - 82, y + 78, 48, 42);
    g.lineStyle(5, 0x71472f, 1);
    g.strokeRect(x + 34, y + 78, 48, 42);
    g.strokeRect(x + width - 82, y + 78, 48, 42);
    g.lineBetween(x + 58, y + 78, x + 58, y + 120);
    g.lineBetween(x + 34, y + 99, x + 82, y + 99);
    g.lineBetween(x + width - 58, y + 78, x + width - 58, y + 120);
    g.lineBetween(x + width - 82, y + 99, x + width - 34, y + 99);
    g.fillStyle(0x70452f, 1);
    g.fillRect(CABIN.doorX * TILE - 22, y + height - 75, 44, 75);
    g.fillStyle(0xe5bd72, 1);
    g.fillCircle(CABIN.doorX * TILE + 13, y + height - 39, 3);
    g.fillStyle(0xb98a5d, 1);
    g.fillRect(CABIN.doorX * TILE - 42, y + height - 7, 84, 9);
    this.add.image((CABIN.left + 1) * TILE, (CABIN.bottom - 1) * TILE, 'farm-atlas-image', 'flowerpot')
      .setDisplaySize(30, 30).setDepth(12);
    this.add.image((CABIN.right - 1) * TILE, (CABIN.bottom - 1) * TILE, 'farm-atlas-image', 'flowerpot')
      .setDisplaySize(30, 30).setDepth(12);
  }

  private drawTreesAndObjects(): void {
    TREE_POSITIONS.forEach(([x, y, frame]) => {
      this.add.image(x * TILE, y * TILE, 'farm-atlas-image', frame)
        .setDisplaySize(84, 92).setDepth(y * TILE / 10 + 5);
    });
    this.truck = this.add.image(36 * TILE, 11 * TILE, 'farm-atlas-image', 'truck')
      .setDisplaySize(122, 88).setDepth(12);
    this.add.image(23 * TILE, 17 * TILE, 'farm-atlas-image', 'well')
      .setDisplaySize(62, 62).setDepth(9);
    this.add.image(7 * TILE, 18 * TILE, 'farm-atlas-image', 'mailbox')
      .setDisplaySize(38, 48).setDepth(9);
    this.add.image(30 * TILE, 18 * TILE, 'farm-atlas-image', 'workbench')
      .setDisplaySize(62, 48).setDepth(9);
  }

  private drawGarden(): void {
    for (let y = 19; y < 25; y += 2) {
      for (let x = 10; x < 22; x += 3) {
        const key = x + ',' + y;
        const frame = this.watered.has(key) ? 'watered' : this.tilled.has(key) ? 'tilled' : 'dirt';
        this.add.image((x + 1) * TILE, (y + 0.5) * TILE, 'farm-atlas-image', frame)
          .setDisplaySize(2 * TILE - 2, TILE - 2).setDepth(3);
        if (this.crops[key]) {
          this.add.image((x + 1) * TILE, (y + 0.5) * TILE, 'farm-atlas-image', this.crops[key]!.growth >= 3 ? 'wheat' : 'sprouts').setDisplaySize(26, 26).setDepth(6);
        } else if (!this.tilled.has(key)) {
          this.add.image((x + 1) * TILE, (y + 0.5) * TILE, 'farm-atlas-image', 'sprouts')
            .setDisplaySize(24, 24).setAlpha(0.55).setDepth(4);
        }
      }
    }
  }

  private createPlayer(): void {
    this.player = this.physics.add.sprite(26 * TILE, 21 * TILE, 'farm-atlas-image', 'hero-down')
      .setDisplaySize(42, 48).setDepth(30);
    this.player.setCollideWorldBounds(true);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setSize(20, 24).setOffset(22, 34);
  }

  private createWorldCollisions(): void {
    const c = this.obstacles;
    const left = FARM.left * TILE;
    const right = FARM.right * TILE;
    const top = FARM.top * TILE;
    const bottom = FARM.bottom * TILE;
    c.addHorizontalWall(left, right, top, 14);
    c.addHorizontalWall(left, FARM.gateLeft * TILE, bottom, 14);
    c.addHorizontalWall(FARM.gateRight * TILE, right, bottom, 14);
    c.addVerticalWall(left, top, bottom, 14);
    c.addVerticalWall(right, top, bottom, 14);

    const cabinLeft = CABIN.left * TILE;
    const cabinRight = CABIN.right * TILE;
    const cabinTop = CABIN.top * TILE;
    const cabinBottom = CABIN.bottom * TILE;
    const doorLeft = (CABIN.doorX - 0.75) * TILE;
    const doorRight = (CABIN.doorX + 0.75) * TILE;
    c.addHorizontalWall(cabinLeft, cabinRight, cabinTop, 18);
    c.addVerticalWall(cabinLeft, cabinTop, cabinBottom, 18);
    c.addVerticalWall(cabinRight, cabinTop, cabinBottom, 18);
    c.addHorizontalWall(cabinLeft, doorLeft, cabinBottom, 18);
    c.addHorizontalWall(doorRight, cabinRight, cabinBottom, 18);

    TREE_POSITIONS.forEach(([x, y]) => c.addBlocker(x * TILE, y * TILE + 22, 22, 20));
    c.addBlocker(23 * TILE, 17 * TILE, 40, 36);
    c.addBlocker(30 * TILE, 18 * TILE, 42, 30);
    c.addBlocker(7 * TILE, 18 * TILE, 24, 24);
  }

  private createHud(): void {
    this.add.rectangle(14, 14, 236, 72, 0x1b2a20, 0.94)
      .setOrigin(0).setStrokeStyle(2, 0xd5b77d).setScrollFactor(0).setDepth(1000);
    this.clockText = this.add.text(28, 23, '', {
      fontFamily: 'system-ui', fontSize: '17px', color: '#fff0c9', fontStyle: 'bold'
    }).setScrollFactor(0).setDepth(1001);
    this.saveStatusText = this.add.text(28, 68, 'Ainda não salvo', {
      fontFamily: 'system-ui', fontSize: '9px', color: '#cbd5b0'
    }).setScrollFactor(0).setDepth(1001);
    this.hintText = this.add.text(14, 96, '', {
      fontFamily: 'system-ui', fontSize: '12px', color: '#fff4d8',
      backgroundColor: '#26382a', padding: { x: 10, y: 7 }
    }).setScrollFactor(0).setDepth(1001);
    this.quickbar = this.add.dom(0, 0).createFromHTML(this.quickbarMarkup())
      .setOrigin(0.5, 1).setScrollFactor(0).setDepth(1002);
    this.bindQuickbar();
    this.layoutHud();
    this.updateClock();
  }

  private quickbarMarkup(): string {
    const slots = TOOLS.map((tool, index) =>
      '<button class="tool-slot' + (this.selectedTool === tool.id ? ' active' : '') +
      '" data-tool="' + tool.id + '" aria-label="' + tool.label + '" title="' + tool.description +
      '"><span>' + tool.icon + '</span><small>' + (index + 1) + '</small></button>'
    ).join('');
    return '<div class="game-toolbar"><div class="tool-slots">' + slots +
      '</div><button class="interact-slot" data-action="interact"><span>↵</span><small>Usar</small></button><button class="interact-slot" data-action="inventory"><span>▣</span><small>Bolsa</small></button></div>';
  }

  private bindQuickbar(): void {
    this.quickbar.addListener('click');
    this.quickbar.on('click', (event: Event) => {
      const target = event.target as HTMLElement;
      const action = target.closest<HTMLElement>('[data-action]');
      if (action?.dataset.action === 'interact') { this.interact(); return; }
      if (action?.dataset.action === 'inventory') { this.openInventory(); return; }
      const button = target.closest<HTMLButtonElement>('[data-tool]');
      if (button) this.selectTool(button.dataset.tool as ToolId);
    });
  }

  private layoutHud(): void {
    if (!this.quickbar) return;
    this.quickbar.setPosition(this.scale.width / 2, this.scale.height - 10);
  }

  private setupInput(): void {
    if (!this.input.keyboard) return;
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,E,ONE,TWO,THREE,FOUR,FIVE,SIX,SEVEN') as Record<string, Phaser.Input.Keyboard.Key>;
    this.input.keyboard.on('keydown-E', () => this.interact());
    this.input.keyboard.on('keydown-I', () => this.openInventory());
    ['ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN'].forEach((key, index) => {
      this.input.keyboard?.on('keydown-' + key, () => this.selectTool(TOOLS[index]!.id));
    });
    this.input.keyboard.on('keydown-F5', () => this.saveGame());
  }

  update(_time: number, delta: number): void {
    if (!this.saveReady) return;
    this.movePlayer();
    this.clockAccumulator += delta;
    if (this.clockAccumulator >= 3000) {
      this.clockAccumulator = 0;
      this.minute += 10;
      if (this.minute >= 60) { this.minute = 0; this.hour++; }
      if (this.hour >= 24) { this.hour = 0; this.day++; }
      this.updateClock();
    }
    this.lastSave += delta;
    if (this.lastSave >= 30000) { this.lastSave = 0; this.saveGame(); }
  }

  private movePlayer(): void {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    let x = 0;
    let y = 0;
    if (this.cursors.left.isDown || this.keys.A?.isDown) x--;
    if (this.cursors.right.isDown || this.keys.D?.isDown) x++;
    if (this.cursors.up.isDown || this.keys.W?.isDown) y--;
    if (this.cursors.down.isDown || this.keys.S?.isDown) y++;
    if (x === 0 && y === 0 && this.moveTarget) {
      const dx = this.moveTarget.x - this.player.x;
      const dy = this.moveTarget.y - this.player.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 8) this.moveTarget = null;
      else { x = dx / distance; y = dy / distance; }
    } else if (x !== 0 || y !== 0) this.moveTarget = null;
    if (x && y) { x *= 0.7071; y *= 0.7071; }
    if (this.isDriving && (x !== 0 || y !== 0)) {
      this.fuel = Math.max(0, this.fuel - 0.002 * 16);
      if (this.fuel <= 0) { this.toggleVehicle(); this.showHint('A caminhonete ficou sem combustível. Compre combustível no catálogo.'); }
    }
    body.setVelocity(x * (this.isDriving ? 205 : 142), y * (this.isDriving ? 205 : 142));
    if (this.isDriving) {
      this.truck.setPosition(this.player.x, this.player.y);
      if (this.player.y > (FARM.bottom - 1) * TILE && this.player.x > FARM.gateLeft * TILE && this.player.x < FARM.gateRight * TILE) {
        this.player.setPosition(this.player.x, (FARM.bottom - 2) * TILE);
        this.toggleVehicle();
        this.showHint('Caminhonete estacionada no acesso. Continue a pé pela trilha.');
      }
    }
    if (x < 0) this.facing = 'left';
    else if (x > 0) this.facing = 'right';
    else if (y < 0) this.facing = 'up';
    else if (y > 0) this.facing = 'down';
    this.player.setFrame(this.isDriving ? 'truck' : 'hero-' + this.facing);
    const doorDistance = Phaser.Math.Distance.Between(
      this.player.x, this.player.y, CABIN.doorX * TILE, CABIN.doorY * TILE + 8
    );
    if (this.player.y > (FARM.bottom + 1) * TILE && this.player.x > FARM.gateLeft * TILE && this.player.x < FARM.gateRight * TILE) {
      this.player.setVelocity(0, 0);
      this.player.setPosition(this.player.x, (FARM.bottom - 1) * TILE);
      this.saveGame();
      this.scene.pause();
      this.scene.launch('ForestScene');
      return;
    }
    if (this.autoEnterHouse && doorDistance < 72) {
      this.autoEnterHouse = false;
      this.moveTarget = null;
      this.enterHouse();
    }
  }

  private interact(): void {
    if (this.isDriving) { this.toggleVehicle(); return; }
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, this.truck.x, this.truck.y) < 112) { this.toggleVehicle(); return; }
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, 7 * TILE, 18 * TILE) < 110) { this.openCatalog(); return; }
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, 30 * TILE, 18 * TILE) < 110) { this.useWorkbench(); return; }
    const doorX = CABIN.doorX * TILE;
    const doorY = CABIN.doorY * TILE + 8;
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, doorX, doorY) < 86) {
      this.enterHouse();
      return;
    }
    const offset = this.facing === 'up' ? [0, -42] : this.facing === 'down' ? [0, 42] :
      this.facing === 'left' ? [-42, 0] : [42, 0];
    this.handleWorldAction(this.player.x + offset[0]!, this.player.y + offset[1]!);
  }

  private openInventory(): void {
    if (this.shopPanel) { this.shopPanel.destroy(); this.shopPanel = undefined; return; }
    const rows = Object.entries(this.inventory).filter(([, amount]) => amount > 0)
      .map(([id, amount]) => '<p><span>' + id.replaceAll('_', ' ') + '</span><b>' + amount + '</b></p>').join('');
    const html = '<div class="catalog-panel"><strong>INVENTÁRIO</strong><p>Moedas: ' + this.money + '</p>' +
      (rows || '<p>Bolsa vazia.</p>') + '<button data-close="1">Fechar</button></div>';
    this.shopPanel = this.add.dom(this.scale.width / 2, this.scale.height / 2).createFromHTML(html)
      .setScrollFactor(0).setDepth(3000);
    this.shopPanel.addListener('click');
    this.shopPanel.on('click', (event: Event) => {
      if ((event.target as HTMLElement).closest('[data-close]')) {
        this.shopPanel?.destroy(); this.shopPanel = undefined;
      }
    });
  }

  private openCatalog(): void {
    if (this.shopPanel) return;
    const html = '<div class="catalog-panel"><strong>CATÁLOGO DE ENCOMENDAS</strong><p>Saldo: ' + this.money + ' moedas</p>' +
      '<button data-buy="turnip_seed">Comprar 5 sementes — 10 moedas</button>' +
      '<button data-buy="wood">Comprar 5 madeiras — 50 moedas</button>' +
      '<button data-buy="stone">Comprar 5 pedras — 40 moedas</button>' +
      '<button data-buy="fuel">Comprar 25% de combustível — 30 moedas</button>' +
      '<button data-sell="turnip">Vender todos os nabos — 12 moedas/un.</button>' +
      '<button data-close="1">Fechar</button></div>';
    this.shopPanel = this.add.dom(this.scale.width / 2, this.scale.height / 2).createFromHTML(html)
      .setScrollFactor(0).setDepth(3000);
    this.shopPanel.addListener('click');
    this.shopPanel.on('click', (event: Event) => {
      const target = event.target as HTMLElement;
      const buy = target.closest<HTMLElement>('[data-buy]')?.dataset.buy;
      const sell = target.closest<HTMLElement>('[data-sell]')?.dataset.sell;
      if (target.closest('[data-close]')) { this.shopPanel?.destroy(); this.shopPanel = undefined; return; }
      if (buy === 'turnip_seed' && this.money >= 10) { this.money -= 10; this.inventory.turnip_seed = (this.inventory.turnip_seed ?? 0) + 5; }
      else if (buy === 'wood' && this.money >= 50) { this.money -= 50; this.inventory.wood = (this.inventory.wood ?? 0) + 5; }
      else if (buy === 'stone' && this.money >= 40) { this.money -= 40; this.inventory.stone = (this.inventory.stone ?? 0) + 5; }
      else if (buy === 'fuel' && this.money >= 30) { this.money -= 30; this.fuel = Math.min(100, this.fuel + 25); }
      else if (sell === 'turnip' && (this.inventory.turnip ?? 0) > 0) {
        const count = this.inventory.turnip ?? 0; this.inventory.turnip = 0; this.money += count * 12;
      } else { this.showHint('Saldo insuficiente ou nenhum item disponível para vender.'); }
      this.saveGame(); this.updateClock();
      this.shopPanel?.destroy(); this.shopPanel = undefined;
      this.showHint('Pedido processado. Saldo atualizado.');
    });
  }

  private useWorkbench(): void {
    if ((this.inventory.wood ?? 0) < 2) { this.showHint('Bancada: são necessárias 2 madeiras para fabricar uma tábua.'); return; }
    this.inventory.wood -= 2;
    this.inventory.wood_plank = (this.inventory.wood_plank ?? 0) + 1;
    this.showHint('Você fabricou 1 tábua. Projetos avançados exigirão receitas conhecidas.');
    this.saveGame();
  }

  private toggleVehicle(): void {
    if (!this.isDriving) {
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, this.truck.x, this.truck.y) > 120) {
        this.showHint('Aproxime-se da caminhonete para entrar.');
        return;
      }
      this.player.setPosition(this.truck.x, this.truck.y);
      this.truck.setVisible(false);
      this.player.setFrame('truck').setDisplaySize(122, 88);
      const body = this.player.body as Phaser.Physics.Arcade.Body;
      body.setSize(72, 48).setOffset(25, 34);
      this.isDriving = true;
      this.showHint('Dirigindo: WASD/setas. E para estacionar e sair.');
    } else {
      this.isDriving = false;
      this.truck.setPosition(this.player.x, this.player.y).setVisible(true);
      this.player.setFrame('hero-' + this.facing).setDisplaySize(42, 48);
      const body = this.player.body as Phaser.Physics.Arcade.Body;
      body.setSize(20, 24).setOffset(22, 34);
      this.showHint('Caminhonete estacionada.');
      this.saveGame();
    }
  }

  private enterHouse(): void {
    this.saveGame();
    this.autoEnterHouse = false;
    this.moveTarget = null;
    this.scene.pause();
    this.scene.launch('HouseInteriorScene');
  }

  private handleWorldAction(worldX: number, worldY: number): void {
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, worldX, worldY) > 96) return;
    this.performToolAction(worldX, worldY);
  }

  private performToolAction(x: number, y: number): void {
    const tx = Math.floor(x / TILE);
    const ty = Math.floor(y / TILE);
    const key = tx + ',' + ty;
    if (this.selectedTool === 'hoe') {
      if (tx < 7 || tx > 23 || ty < 18 || ty > 26) {
        this.showHint('Use a enxada nos canteiros próximos à cabana.'); return;
      }
      this.tilled.add(key);
      this.add.image((tx + 0.5) * TILE, (ty + 0.5) * TILE, 'farm-atlas-image', 'tilled')
        .setDisplaySize(TILE - 2, TILE - 2).setDepth(5);
      this.showHint('Terra preparada. Agora você pode regar.');
      this.saveGame();
      return;
    }
    if (this.selectedTool === 'seed-bag') {
      if (!this.tilled.has(key)) { this.showHint('Prepare o solo com a enxada antes de plantar.'); return; }
      if ((this.inventory.turnip_seed ?? 0) <= 0) { this.showHint('Você não tem sementes. Compre sementes na loja.'); return; }
      if (this.crops[key]) { this.showHint('Este canteiro já tem uma planta.'); return; }
      this.inventory.turnip_seed--;
      this.crops[key] = { plantId: 'turnip', plantedDay: this.day, growth: 0 };
      this.add.image((tx + 0.5) * TILE, (ty + 0.5) * TILE, 'farm-atlas-image', 'sprouts').setDisplaySize(24, 24).setDepth(7);
      this.showHint('Semente plantada. Regue e durma para avançar o crescimento.');
      this.saveGame();
      return;
    }
    if (this.selectedTool === 'hand' && this.crops[key]) {
      const crop = this.crops[key]!;
      if (crop.growth < 3) { this.showHint('A planta ainda está crescendo.'); return; }
      delete this.crops[key];
      this.inventory.turnip = (this.inventory.turnip ?? 0) + 2;
      this.add.image((tx + 0.5) * TILE, (ty + 0.5) * TILE, 'farm-atlas-image', 'tilled').setDisplaySize(TILE - 2, TILE - 2).setDepth(8);
      this.showHint('Colheita realizada: +2 nabos.');
      this.saveGame();
      return;
    }
    if (this.selectedTool === 'watering-can') {
      if (!this.tilled.has(key)) { this.showHint('Prepare o solo com a enxada antes de regar.'); return; }
      this.watered.add(key);
      this.add.image((tx + 0.5) * TILE, (ty + 0.5) * TILE, 'farm-atlas-image', 'watered')
        .setDisplaySize(TILE - 2, TILE - 2).setDepth(6);
      this.showHint('Canteiro regado.');
      this.saveGame();
      return;
    }
    if (this.selectedTool === 'sword') { this.showHint('A fazenda está tranquila por enquanto.'); return; }
    if (this.selectedTool === 'axe' || this.selectedTool === 'pickaxe') {
      this.showHint('Explore a floresta para encontrar recursos para esta ferramenta.'); return;
    }
    this.showHint('Aproxime-se de uma construção ou objeto para interagir.');
  }

  private selectTool(tool: ToolId): void {
    this.selectedTool = tool;
    this.quickbar.destroy();
    this.quickbar = this.add.dom(0, 0).createFromHTML(this.quickbarMarkup())
      .setOrigin(0.5, 1).setScrollFactor(0).setDepth(1002);
    this.bindQuickbar();
    this.layoutHud();
    const selected = TOOLS.find(item => item.id === tool);
    this.showHint('Ferramenta selecionada: ' + selected?.label + '.');
    this.saveGame();
  }

  private updateClock(): void {
    const hh = String(this.hour).padStart(2, '0');
    const mm = String(this.minute).padStart(2, '0');
    this.clockText.setText('DIA ' + this.day + '  •  ' + hh + ':' + mm + '\n' + this.money + ' moedas');
  }

  private showHint(message: string): void { this.hintText?.setText(message); }

  private updateSaveStatus(updatedAt?: string): void {
    if (!this.saveStatusText) return;
    this.saveStatusText.setText(updatedAt
      ? 'Salvo às ' + new Date(updatedAt).toLocaleTimeString()
      : 'Ainda não salvo');
  }

  private collectForestLoot(): void {
    const loot = this.registry.get('forestInventory') as Record<string, number> | undefined;
    if (!loot) return;
    Object.entries(loot).forEach(([id, amount]) => { this.inventory[id] = (this.inventory[id] ?? 0) + amount; });
    this.registry.remove('forestInventory');
    this.saveGame();
    this.showHint('Recursos da floresta adicionados ao inventário.');
  }

  private saveGame(): void {
    if (!this.player || !this.saveReady || !this.saveService) return;
    void this.saveService.update(1, previous => {
      const base = previous ?? createDefaultGameState();
      return {
        ...base,
        player: { ...base.player, x: this.player.x, y: this.player.y, facing: this.facing },
        world: { ...base.world, day: this.day, season: this.season, hour: this.hour, minute: this.minute },
        farm: { tilled: [...this.tilled], watered: [...this.watered], crops: { ...this.crops } },
        selectedTool: this.selectedTool,
        inventory: { ...base.inventory, ...this.inventory },
        money: this.money,
        vehicle: {
          ...base.vehicle, x: this.truck?.x ?? 36 * TILE,
          y: this.truck?.y ?? 11 * TILE, fuel: this.fuel
        }
      };
    }).then(envelope => {
      this.updateSaveStatus(envelope.updatedAt);
    }).catch(error => {
      this.updateSaveStatus();
      this.showHint('Falha ao salvar: ' + (error instanceof Error ? error.message : 'erro desconhecido'));
    });
  }

  private async loadGame(): Promise<void> {
    try {
      const migrationReport = await this.saveService.initialize();
      const envelope = await this.saveService.load(1);
      const data = envelope?.state;
      const migrationNotice = migrationReport.invalid || migrationReport.futureVersion || migrationReport.conflicts || migrationReport.failed
        ? ' Atenção: ' + migrationReport.invalid + ' inválido(s), ' + migrationReport.futureVersion + ' de versão futura, ' + migrationReport.conflicts + ' conflito(s) e ' + migrationReport.failed + ' falha(s) foram preservados para análise.'
        : '';
      if (!data) {
        this.saveReady = true;
        this.updateSaveStatus();
        this.drawGarden();
        this.showHint('Novo jogo. F5 salva seu progresso.' + migrationNotice);
        return;
      }
      this.player.setPosition(data.player.x, data.player.y);
      this.facing = data.player.facing;
      this.day = data.world.day;
      this.season = data.world.season;
      this.hour = data.world.hour;
      this.minute = data.world.minute;
      this.selectedTool = TOOLS.some(tool => tool.id === data.selectedTool) ? data.selectedTool as ToolId : 'hand';
      this.tilled = new Set(data.farm.tilled);
      this.watered = new Set(data.farm.watered);
      this.crops = data.farm.crops;
      this.inventory = data.inventory;
      this.money = data.money;
      this.truck?.setPosition(data.vehicle.x, data.vehicle.y);
      this.fuel = data.vehicle.fuel;
      this.saveReady = true;
      this.updateClock();
      this.updateSaveStatus(envelope.updatedAt);
      this.drawGarden();
      this.showHint('Seu progresso foi restaurado.' + migrationNotice);
    } catch (error) {
      this.showHint('Não foi possível carregar o salvamento: ' + (error instanceof Error ? error.message : 'erro desconhecido'));
    }
  }
}

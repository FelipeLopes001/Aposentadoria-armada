import Phaser from 'phaser';
import { SaveSystem, type SaveData } from '../systems/SaveSystem';
import { TOOLS, type ToolId } from '../data/tools';

const TILE = 32;
const WORLD_W = 52;
const WORLD_H = 36;
type Facing = 'up' | 'down' | 'left' | 'right';

export class FarmScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Container;
  private playerBody!: Phaser.GameObjects.Rectangle;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private facing: Facing = 'down';
  private selectedTool: ToolId = 'hand';
  private day = 1;
  private hour = 7;
  private minute = 0;
  private clockAccumulator = 0;
  private tilled = new Set<string>();
  private watered = new Set<string>();
  private worldLayer!: Phaser.GameObjects.Container;
  private statusText!: Phaser.GameObjects.Text;
  private clockText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private quickbar!: Phaser.GameObjects.DOMElement;
  private lastSave = 0;
  private moveTarget: { x: number; y: number } | null = null;

  constructor() { super('FarmScene'); }

  create(): void {
    this.cameras.main.setBackgroundColor('#8bbd73');
    this.worldLayer = this.add.container(0, 0);
    this.drawWorld();
    this.createPlayer();
    this.createHud();
    this.setupInput();
    this.loadGame();
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setZoom(Math.min(1.35, Math.max(0.85, this.scale.width / 1050)));
    this.scale.on('resize', (size: Phaser.Structs.Size) => {
      this.cameras.main.setZoom(Math.min(1.35, Math.max(0.85, size.width / 1050)));
    });
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!pointer.wasTouch) return;
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, pointer.worldX, pointer.worldY);
      if (distance <= 100) this.handleWorldAction(pointer.worldX, pointer.worldY);
      else this.moveTarget = { x: pointer.worldX, y: pointer.worldY };
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.saveGame());
    this.showHint('Bem-vindo à sua nova vida. Use WASD ou as setas para andar.');
  }

  private drawWorld(): void {
    const g = this.add.graphics();
    // Grass base with subtle pixel-like variation.
    g.fillStyle(0x79a95f, 1); g.fillRect(0, 0, WORLD_W * TILE, WORLD_H * TILE);
    for (let y = 0; y < WORLD_H; y++) for (let x = 0; x < WORLD_W; x++) {
      const seed = (x * 17 + y * 31) % 11;
      if (seed === 0) { g.fillStyle(0x6f9d58, 0.42); g.fillRect(x*TILE+8, y*TILE+9, 3, 3); }
      if (seed === 4) { g.fillStyle(0x9bc477, 0.35); g.fillRect(x*TILE+22, y*TILE+21, 2, 2); }
    }
    // Farm boundary fence with a gate at the southern edge.
    g.lineStyle(5, 0x795334, 1);
    g.strokeRect(5*TILE, 5*TILE, 42*TILE, 25*TILE);
    g.lineStyle(2, 0xc79a61, 1);
    for (let x = 5; x <= 47; x++) { g.lineBetween(x*TILE,5*TILE,x*TILE,5*TILE+9); g.lineBetween(x*TILE,30*TILE,x*TILE,30*TILE+9); }
    for (let y = 5; y <= 30; y++) { g.lineBetween(5*TILE,y*TILE,5*TILE+9,y*TILE); g.lineBetween(47*TILE,y*TILE,47*TILE+9,y*TILE); }
    // Gate opening.
    g.fillStyle(0x79a95f, 1); g.fillRect(24*TILE, 30*TILE-4, 4*TILE, 12);
    g.lineStyle(5, 0x795334, 1); g.lineBetween(24*TILE,30*TILE,24*TILE,30*TILE+10); g.lineBetween(28*TILE,30*TILE,28*TILE,30*TILE+10);
    // Cabin and porch.
    g.fillStyle(0x9a6845, 1); g.fillRect(10*TILE, 9*TILE, 9*TILE, 7*TILE);
    g.fillStyle(0x69452f, 1); g.fillTriangle(9*TILE,9*TILE,14.5*TILE,5.8*TILE,20*TILE,9*TILE);
    g.fillStyle(0xe3c28b, 1); g.fillRect(11*TILE,10*TILE,7*TILE,5*TILE);
    g.fillStyle(0x4b3527, 1); g.fillRect(14*TILE,12*TILE,2*TILE,3*TILE);
    g.fillStyle(0xc69a62, 1); g.fillRect(12*TILE,16*TILE,5*TILE,2*TILE);
    // Garden plots.
    for (let y = 19; y < 25; y += 2) for (let x = 10; x < 22; x += 3) {
      g.fillStyle(0x8b633f, 1); g.fillRoundedRect(x*TILE,y*TILE,2*TILE,TILE,4);
    }
    // Old pickup inherited from the father.
    g.fillStyle(0x9d4938, 1); g.fillRoundedRect(34*TILE, 10*TILE, 5*TILE, 2.5*TILE, 5);
    g.fillStyle(0x34434a, 1); g.fillRect(35*TILE, 9*TILE, 2*TILE, TILE);
    g.fillStyle(0x252b2d, 1);
    for (const x of [35,38]) { g.fillCircle(x*TILE, 12.5*TILE, 5); }
    // A few trees at the property edge.
    for (const [x,y] of [[8,7],[21,7],[43,8],[44,26],[8,27],[40,28]]) {
      g.fillStyle(0x60432f, 1); g.fillRect(x*TILE+13,y*TILE+17,7,17);
      g.fillStyle(0x376e45, 1); g.fillCircle(x*TILE+16,y*TILE+12,18);
      g.fillStyle(0x4e8b50, 1); g.fillCircle(x*TILE+8,y*TILE+8,10);
    }
    this.worldLayer.add(g);
  }

  private createPlayer(): void {
    const shadow = this.add.ellipse(0, 15, 22, 9, 0x243025, 0.28);
    const body = this.add.rectangle(0, 0, 18, 26, 0x405f87).setStrokeStyle(2, 0x23384f);
    const head = this.add.circle(0, -18, 10, 0xe4b98e).setStrokeStyle(2, 0x684c3d);
    const hair = this.add.rectangle(0, -26, 17, 6, 0x49352d);
    this.playerBody = body;
    this.player = this.add.container(26*TILE, 21*TILE, [shadow, body, head, hair]);
    this.physics.add.existing(this.player);
    const physicsBody = this.player.body as Phaser.Physics.Arcade.Body;
    physicsBody.setSize(18, 22).setOffset(-9, -11);
    physicsBody.setCollideWorldBounds(true);
    this.physics.world.setBounds(0, 0, WORLD_W*TILE, WORLD_H*TILE);
    this.cameras.main.setBounds(0, 0, WORLD_W*TILE, WORLD_H*TILE);
  }

  private createHud(): void {
    const hud = this.add.container(0, 0).setScrollFactor(0).setDepth(1000);
    const panel = this.add.rectangle(14, 14, 270, 76, 0x17251d, 0.92).setOrigin(0).setStrokeStyle(2, 0xc5a66c);
    this.clockText = this.add.text(28, 24, '', { fontFamily: 'system-ui', fontSize: '17px', color: '#f7e8bd', fontStyle: 'bold' });
    this.statusText = this.add.text(28, 51, 'Vida 100  •  Energia 100', { fontFamily: 'system-ui', fontSize: '12px', color: '#e3e9d7' });
    hud.add([panel, this.clockText, this.statusText]);
    const hintBg = this.add.rectangle(14, 102, 320, 34, 0x17251d, 0.86).setOrigin(0);
    this.hintText = this.add.text(25, 110, '', { fontFamily: 'system-ui', fontSize: '11px', color: '#fff1d0' });
    hud.add([hintBg, this.hintText]);
    this.quickbar = this.add.dom(0, 0).createFromHTML(this.quickbarMarkup()).setOrigin(0, 0).setScrollFactor(0).setDepth(1001);
    this.quickbar.addListener('click');
    this.quickbar.on('click', (event: Event) => {
      const target = event.target as HTMLElement;
      const button = target.closest<HTMLButtonElement>('[data-tool]');
      if (button) this.selectTool(button.dataset.tool as ToolId);
    });
    this.layoutHud();
    this.scale.on('resize', () => this.layoutHud());
    this.updateClock();
  }

  private quickbarMarkup(): string {
    return '<div class="quickbar" role="toolbar" aria-label="Ferramentas">' +
      TOOLS.map((tool, i) => '<button class="tool-slot '+(this.selectedTool===tool.id?'active':'')+'" data-tool="'+tool.id+'" title="'+tool.description+'"><span>'+tool.icon+'</span><small>'+(i+1)+'</small></button>').join('') +
      '</div>';
  }

  private layoutHud(): void {
    const y = this.scale.height - 74;
    this.quickbar?.setPosition(this.scale.width / 2, y);
  }

  private setupInput(): void {
    if (!this.input.keyboard) return;
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,E,ONE,TWO,THREE,FOUR,FIVE,SIX') as Record<string, Phaser.Input.Keyboard.Key>;
    this.input.keyboard.on('keydown-E', () => this.interact());
    const numberKeys = ['ONE','TWO','THREE','FOUR','FIVE','SIX'];
    numberKeys.forEach((key, i) => this.input.keyboard?.on('keydown-'+key, () => this.selectTool(TOOLS[i]!.id)));
    this.input.keyboard.on('keydown-F5', () => this.saveGame());
  }

  update(_time: number, delta: number): void {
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
    const speed = 145;
    let x = 0, y = 0;
    if (this.cursors.left.isDown || this.keys.A?.isDown) x--;
    if (this.cursors.right.isDown || this.keys.D?.isDown) x++;
    if (this.cursors.up.isDown || this.keys.W?.isDown) y--;
    if (this.cursors.down.isDown || this.keys.S?.isDown) y++;
    if (x && y) { x *= 0.7071; y *= 0.7071; }
    if (x === 0 && y === 0 && this.moveTarget) {
      const dx = this.moveTarget.x - this.player.x;
      const dy = this.moveTarget.y - this.player.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 8) {
        this.moveTarget = null;
        body.setVelocity(0, 0);
      } else {
        x = dx / distance;
        y = dy / distance;
      }
    } else if (x !== 0 || y !== 0) {
      this.moveTarget = null;
    }
    body.setVelocity(x*speed, y*speed);
    if (x < 0) this.facing = 'left'; else if (x > 0) this.facing = 'right';
    else if (y < 0) this.facing = 'up'; else if (y > 0) this.facing = 'down';
    this.playerBody.setFillStyle(this.facing === 'up' ? 0x526d91 : 0x405f87);
  }

  private selectTool(tool: ToolId): void {
    this.selectedTool = tool;
    this.quickbar?.destroy();
    this.quickbar = this.add.dom(0, 0).createFromHTML(this.quickbarMarkup()).setOrigin(0, 0).setScrollFactor(0).setDepth(1001);
    this.quickbar.addListener('click');
    this.quickbar.on('click', (event: Event) => {
      const target = event.target as HTMLElement;
      const button = target.closest<HTMLButtonElement>('[data-tool]');
      if (button) this.selectTool(button.dataset.tool as ToolId);
    });
    this.layoutHud();
    const selected = TOOLS.find(t => t.id === tool);
    this.showHint('Ferramenta: '+selected?.label+'.');
    this.saveGame();
  }

  private handleWorldAction(worldX: number, worldY: number): void {
    const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, worldX, worldY);
    if (distance > 100) return;
    this.performToolAction(worldX, worldY);
  }

  private interact(): void {
    const offset = this.facing === 'up' ? [0,-42] : this.facing === 'down' ? [0,42] : this.facing === 'left' ? [-42,0] : [42,0];
    this.performToolAction(this.player.x+offset[0]!, this.player.y+offset[1]!);
  }

  private performToolAction(x: number, y: number): void {
    const tx = Math.floor(x/TILE), ty = Math.floor(y/TILE);
    const key = tx+','+ty;
    if (this.selectedTool === 'hoe') {
      if (tx < 7 || tx > 23 || ty < 18 || ty > 26) { this.showHint('Prepare o solo na área de cultivo.'); return; }
      this.tilled.add(key); this.drawSoil(tx,ty); this.showHint('Solo preparado. Você aprendeu um pouco de agricultura.'); this.saveGame(); return;
    }
    if (this.selectedTool === 'watering-can') {
      if (!this.tilled.has(key)) { this.showHint('Primeiro prepare o solo com a enxada.'); return; }
      this.watered.add(key); this.drawWater(tx,ty); this.showHint('Canteiro regado.'); this.saveGame(); return;
    }
    if (this.selectedTool === 'sword') { this.showHint('Você ainda não encontrou ameaças por aqui.'); return; }
    if (this.selectedTool === 'axe' || this.selectedTool === 'pickaxe') { this.showHint('Explore a floresta e as minas para encontrar alvos para esta ferramenta.'); return; }
    this.showHint('Você está na sua fazenda. A porteira fica ao sul.');
  }

  private drawSoil(tx: number, ty: number): void {
    const g = this.add.graphics().setDepth(2);
    g.fillStyle(0x795234,1); g.fillRoundedRect(tx*TILE+2,ty*TILE+2,TILE-4,TILE-4,4);
    g.lineStyle(1,0x9a7049,1); g.lineBetween(tx*TILE+5,ty*TILE+10,tx*TILE+TILE-5,ty*TILE+10);
  }
  private drawWater(tx: number, ty: number): void {
    const g = this.add.graphics().setDepth(3);
    g.fillStyle(0x5b9db4,0.55); g.fillRoundedRect(tx*TILE+3,ty*TILE+3,TILE-6,TILE-6,4);
  }

  private updateClock(): void {
    const hh = String(this.hour).padStart(2,'0'), mm = String(this.minute).padStart(2,'0');
    this.clockText.setText('Dia '+this.day+'  •  '+hh+':'+mm);
  }
  private showHint(message: string): void { this.hintText?.setText(message); }

  private saveGame(): void {
    if (!this.player) return;
    const data: SaveData = {
      version: 1,
      player: { x: this.player.x, y: this.player.y, facing: this.facing },
      world: { day: this.day, season: 'spring', hour: this.hour, minute: this.minute },
      farm: { tilled: [...this.tilled], watered: [...this.watered] },
      selectedTool: this.selectedTool,
      updatedAt: new Date().toISOString()
    };
    SaveSystem.write(data);
    this.showHint('Progresso salvo.');
  }

  private loadGame(): void {
    const data = SaveSystem.load();
    if (!data) { this.showHint('Novo jogo iniciado. F5 salva a qualquer momento.'); return; }
    this.player.setPosition(data.player.x, data.player.y);
    this.facing = data.player.facing;
    this.day = data.world.day; this.hour = data.world.hour; this.minute = data.world.minute;
    this.selectedTool = data.selectedTool as ToolId;
    this.tilled = new Set(data.farm.tilled); this.watered = new Set(data.farm.watered);
    for (const tile of this.tilled) { const [x,y]=tile.split(',').map(Number); this.drawSoil(x!,y!); }
    for (const tile of this.watered) { const [x,y]=tile.split(',').map(Number); this.drawWater(x!,y!); }
    this.updateClock();
    this.showHint('Seu progresso anterior foi restaurado.');
  }
}

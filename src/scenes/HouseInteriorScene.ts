import Phaser from 'phaser';
import { WorldCollisionSystem } from '../systems/WorldCollisionSystem';
import { SaveSystem } from '../systems/SaveSystem';

type Direction = 'up' | 'down' | 'left' | 'right';

export class HouseInteriorScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private direction: Direction = 'down';
  private moveTarget: { x: number; y: number } | null = null;
  private hint!: Phaser.GameObjects.Text;
  private feedback!: Phaser.GameObjects.Text;

  constructor() { super('HouseInteriorScene'); }

  create(): void {
    this.cameras.main.setBackgroundColor('#342b25');
    this.add.rectangle(0, 0, 800, 600, 0x4a382b).setOrigin(0);
    this.add.rectangle(32, 28, 736, 520, 0xd8bd91).setOrigin(0)
      .setStrokeStyle(8, 0x67462f);
    this.add.rectangle(400, 285, 710, 480, 0xc39a6a).setStrokeStyle(3, 0x9b744f);
    for (let y = 54; y < 520; y += 32) {
      for (let x = 54; x < 750; x += 32) {
        if ((x / 32 + y / 32) % 2 === 0) {
          this.add.rectangle(x, y, 30, 30, 0xd2aa78).setAlpha(0.38);
        }
      }
    }

    this.add.image(160, 145, 'farm-atlas-image', 'bed').setDisplaySize(150, 118);
    this.add.image(625, 150, 'farm-atlas-image', 'stove').setDisplaySize(92, 110);
    this.add.image(420, 245, 'farm-atlas-image', 'table').setDisplaySize(118, 86);
    this.add.image(330, 245, 'farm-atlas-image', 'chair').setDisplaySize(54, 65);
    this.add.image(520, 390, 'farm-atlas-image', 'shelf').setDisplaySize(90, 112);
    this.add.image(400, 535, 'farm-atlas-image', 'interior-door').setDisplaySize(100, 64);

    this.player = this.physics.add.sprite(400, 440, 'farm-atlas-image', 'hero-down')
      .setDisplaySize(44, 48).setDepth(20);
    this.player.setCollideWorldBounds(true);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setSize(20, 24).setOffset(22, 34);
    this.physics.world.setBounds(32, 28, 736, 520);
    this.cameras.main.setBounds(0, 0, 800, 600);
    const collisions = new WorldCollisionSystem(this, this.player);
    collisions.addHorizontalWall(32, 768, 28, 16);
    collisions.addHorizontalWall(32, 350, 548, 16);
    collisions.addHorizontalWall(450, 768, 548, 16);
    collisions.addVerticalWall(32, 28, 548, 16);
    collisions.addVerticalWall(768, 28, 548, 16);
    collisions.addBlocker(160, 145, 122, 84);
    collisions.addBlocker(625, 150, 78, 76);
    collisions.addBlocker(420, 245, 84, 48);
    collisions.addBlocker(520, 390, 72, 68);

    this.feedback = this.add.text(400, 575, '', { fontFamily: 'system-ui', fontSize: '13px', color: '#fff4d8', backgroundColor: '#26382a', padding: { x: 10, y: 7 } }).setOrigin(0.5).setScrollFactor(0).setDepth(101);

    this.hint = this.add.text(400, 18, 'CASA  •  E ou toque na porta para sair', {
      fontFamily: 'system-ui', fontSize: '15px', color: '#fff0cf',
      backgroundColor: '#3a2b22', padding: { x: 12, y: 7 }
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(100);

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = this.input.keyboard.addKeys('W,A,S,D,E') as Record<string, Phaser.Input.Keyboard.Key>;
      this.input.keyboard.on('keydown-E', () => this.interactNearest());
    }

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const targets = [
        { id: 'bed', x: 160, y: 145, radius: 78 },
        { id: 'stove', x: 625, y: 150, radius: 64 },
        { id: 'table', x: 420, y: 245, radius: 70 },
        { id: 'shelf', x: 520, y: 390, radius: 72 },
        { id: 'door', x: 400, y: 535, radius: 58 }
      ];
      const target = targets.find(item => Phaser.Math.Distance.Between(pointer.worldX, pointer.worldY, item.x, item.y) <= item.radius);
      if (target) {
        if (Phaser.Math.Distance.Between(this.player.x, this.player.y, target.x, target.y) <= 112) this.useObject(target.id);
        else this.moveTarget = { x: target.x, y: target.y - 54 };
        return;
      }
      this.moveTarget = { x: pointer.worldX, y: pointer.worldY };
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.removeAllListeners());
  }

  update(): void {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    let x = 0;
    let y = 0;
    if (this.cursors?.left.isDown || this.keys?.A?.isDown) x--;
    if (this.cursors?.right.isDown || this.keys?.D?.isDown) x++;
    if (this.cursors?.up.isDown || this.keys?.W?.isDown) y--;
    if (this.cursors?.down.isDown || this.keys?.S?.isDown) y++;

    if (x === 0 && y === 0 && this.moveTarget) {
      const dx = this.moveTarget.x - this.player.x;
      const dy = this.moveTarget.y - this.player.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 8) this.moveTarget = null;
      else { x = dx / distance; y = dy / distance; }
    } else if (x !== 0 || y !== 0) this.moveTarget = null;

    if (x && y) { x *= 0.7071; y *= 0.7071; }
    body.setVelocity(x * 135, y * 135);
    if (x < 0) this.direction = 'left';
    else if (x > 0) this.direction = 'right';
    else if (y < 0) this.direction = 'up';
    else if (y > 0) this.direction = 'down';
    this.player.setFrame('hero-' + this.direction);
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, 400, 535) < 80) {
      this.hint.setText('PORTA  •  Toque aqui ou pressione E para sair');
    } else {
      this.hint.setText('CASA  •  WASD / setas ou toque para andar');
    }
  }

  private interactNearest(): void {
    const targets = [
      { id: 'bed', x: 160, y: 145 }, { id: 'stove', x: 625, y: 150 },
      { id: 'table', x: 420, y: 245 }, { id: 'shelf', x: 520, y: 390 },
      { id: 'door', x: 400, y: 535 }
    ];
    const nearest = targets.map(target => ({ ...target, distance: Phaser.Math.Distance.Between(this.player.x, this.player.y, target.x, target.y) }))
      .sort((a, b) => a.distance - b.distance)[0];
    if (nearest && nearest.distance <= 112) this.useObject(nearest.id);
    else this.feedback.setText('Aproxime-se de um móvel ou da porta para interagir.');
  }

  private useObject(id: string): void {
    if (id === 'door') { this.tryExit(); return; }
    const save = SaveSystem.load();
    if (!save) { this.feedback.setText('Não foi possível carregar seus dados.'); return; }
    if (id === 'bed') {
      Object.entries(save.farm.crops).forEach(([key, crop]) => {
        if (save.farm.watered.includes(key)) crop.growth = Math.min(3, crop.growth + 1);
      });
      save.world.day += 1;
      if (save.world.day > 28) {
        save.world.day = 1;
        const seasons = ['spring', 'summer', 'autumn', 'winter'] as const;
        save.world.season = seasons[(seasons.indexOf(save.world.season) + 1) % seasons.length]!;
      }
      save.world.hour = 7;
      save.world.minute = 0;
      save.player.health = Math.min(100, save.player.health + 30);
      save.player.stamina = 100;
      save.farm.watered = [];
      this.feedback.setText('Você descansou. Um novo dia começou; vida e vigor recuperados.');
    } else if (id === 'stove') {
      const ingredients = save.inventory.turnip ?? 0;
      if (ingredients > 0) {
        save.inventory.turnip = ingredients - 1;
        save.inventory.simple_meal = (save.inventory.simple_meal ?? 0) + 1;
        this.feedback.setText('Você preparou uma refeição simples com um nabo.');
      } else {
        this.feedback.setText('Fogão: consiga vegetais na fazenda ou compre ingredientes para cozinhar.');
      }
    } else if (id === 'table') {
      this.feedback.setText('Mesa de trabalho: projetos e fabricação serão liberados conforme você aprender receitas.');
    } else if (id === 'shelf') {
      this.feedback.setText('Livro de projetos: receitas, construções e técnicas aprendidas serão consultadas aqui.');
    }
    SaveSystem.write(save);
  }

  private tryExit(): void {
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, 400, 535) > 112) {
      this.hint.setText('Chegue perto da porta para sair.');
      return;
    }
    this.scene.stop();
    this.scene.resume('FarmScene');
  }
}

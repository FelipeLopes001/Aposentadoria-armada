import Phaser from 'phaser';

type Direction = 'up' | 'down' | 'left' | 'right';
type Resource = { x: number; y: number; kind: 'wood' | 'stone' | 'herb'; amount: number };

export class ForestScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private facing: Direction = 'down';
  private resources: Resource[] = [];
  private resourceViews: Phaser.GameObjects.Container[] = [];
  private hint!: Phaser.GameObjects.Text;
  private enemy!: Phaser.GameObjects.Arc;
  private enemyHp = 12;
  private enemyActive = true;
  private attackCooldown = 0;
  private moveTarget: { x: number; y: number } | null = null;

  constructor() { super('ForestScene'); }

  create(): void {
    this.cameras.main.setBackgroundColor('#294b32');
    this.add.rectangle(0, 0, 1600, 1200, 0x315b38).setOrigin(0);
    for (let i = 0; i < 90; i++) {
      const x = 35 + ((i * 197) % 1510);
      const y = 35 + ((i * 131) % 1120);
      this.add.circle(x, y, 9 + (i % 4) * 3, i % 3 ? 0x426c3e : 0x587b46).setDepth(y);
    }
    this.add.rectangle(800, 1120, 260, 130, 0x9b8052).setDepth(1);
    this.add.text(800, 1150, 'CAMINHO DE VOLTA À FAZENDA', { fontFamily: 'system-ui', fontSize: '16px', color: '#fff0cf', backgroundColor: '#3a2b22', padding: { x: 10, y: 6 } }).setOrigin(0.5).setDepth(2);
    const treeObstacles: Phaser.GameObjects.Image[] = [];
    for (let i = 0; i < 28; i++) {
      const x = 50 + ((i * 283) % 1500);
      const y = 50 + ((i * 173) % 1000);
      const tree = this.add.image(x, y, 'farm-atlas-image', i % 2 ? 'pine' : 'tree').setDisplaySize(86, 100).setDepth(y + 4);
      this.physics.add.existing(tree, true);
      treeObstacles.push(tree);
    }
    this.resources = [
      { x: 260, y: 270, kind: 'wood', amount: 3 }, { x: 520, y: 430, kind: 'herb', amount: 2 },
      { x: 980, y: 260, kind: 'stone', amount: 3 }, { x: 1260, y: 720, kind: 'herb', amount: 2 },
      { x: 730, y: 850, kind: 'wood', amount: 4 }
    ];
    this.resourceViews = this.resources.map(r => {
      const color = r.kind === 'wood' ? 0x9a6538 : r.kind === 'stone' ? 0x9ca5a2 : 0x79b75a;
      const view = this.add.container(r.x, r.y, [
        this.add.circle(0, 0, 15, color).setStrokeStyle(2, 0xe8d5a0),
        this.add.text(0, -28, r.kind === 'wood' ? 'MADEIRA' : r.kind === 'stone' ? 'PEDRA' : 'ERVA', { fontSize: '10px', color: '#fff' }).setOrigin(0.5)
      ]).setDepth(r.y + 8);
      return view;
    });
    this.enemy = this.add.circle(1120, 520, 25, 0x8a4b9a).setStrokeStyle(3, 0xd8a7ef).setDepth(530);
    this.add.text(1120, 480, 'SLIME SELVAGEM', { fontSize: '11px', color: '#fff' }).setOrigin(0.5).setDepth(531);
    this.player = this.physics.add.sprite(800, 1010, 'farm-atlas-image', 'hero-up').setDisplaySize(44, 52).setDepth(1020);
    this.player.setCollideWorldBounds(true);
    treeObstacles.forEach(tree => this.physics.add.collider(this.player, tree));
    (this.player.body as Phaser.Physics.Arcade.Body).setSize(20, 24).setOffset(22, 34);
    this.physics.world.setBounds(0, 0, 1600, 1200);
    this.cameras.main.setBounds(0, 0, 1600, 1200);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.hint = this.add.text(16, 16, 'FLORESTA • Explore, colete e volte à fazenda pela trilha sul.', { fontFamily: 'system-ui', fontSize: '13px', color: '#fff0cf', backgroundColor: '#26382a', padding: { x: 10, y: 8 } }).setScrollFactor(0).setDepth(2000);
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = this.input.keyboard.addKeys('W,A,S,D,E,SPACE,ESC') as Record<string, Phaser.Input.Keyboard.Key>;
      this.input.keyboard.on('keydown-E', () => this.interact());
      this.input.keyboard.on('keydown-ESC', () => this.returnToFarm());
      this.input.keyboard.on('keydown-SPACE', () => this.attack());
    }
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (Phaser.Math.Distance.Between(p.worldX, p.worldY, this.player.x, this.player.y) < 100) this.interact();
      else this.moveTarget = { x: p.worldX, y: p.worldY };
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.removeAllListeners());
  }

  update(_time: number, delta: number): void {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    let x = 0, y = 0;
    if (this.cursors?.left.isDown || this.keys?.A?.isDown) x--;
    if (this.cursors?.right.isDown || this.keys?.D?.isDown) x++;
    if (this.cursors?.up.isDown || this.keys?.W?.isDown) y--;
    if (this.cursors?.down.isDown || this.keys?.S?.isDown) y++;
    if (x === 0 && y === 0 && this.moveTarget) {
      const dx = this.moveTarget.x - this.player.x;
      const dy = this.moveTarget.y - this.player.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 10) this.moveTarget = null;
      else { x = dx / distance; y = dy / distance; }
    } else if (x !== 0 || y !== 0) this.moveTarget = null;
    if (x && y) { x *= 0.7071; y *= 0.7071; }
    body.setVelocity(x * 145, y * 145);
    if (x < 0) this.facing = 'left'; else if (x > 0) this.facing = 'right'; else if (y < 0) this.facing = 'up'; else if (y > 0) this.facing = 'down';
    this.player.setFrame('hero-' + this.facing);
    this.attackCooldown = Math.max(0, this.attackCooldown - delta);
    if (this.player.y > 1080 && this.player.x > 660 && this.player.x < 940) this.returnToFarm();
    if (this.enemyActive && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.enemy.x, this.enemy.y) < 42) {
      this.hint.setText('O slime está próximo! Pressione ESPAÇO para atacar.');
    }
  }

  private interact(): void {
    const nearest = this.resources.find(r => Phaser.Math.Distance.Between(this.player.x, this.player.y, r.x, r.y) < 76);
    if (nearest) {
      const bag = (this.registry.get('forestInventory') as Record<string, number> | undefined) ?? {};
      bag[nearest.kind] = (bag[nearest.kind] ?? 0) + nearest.amount;
      this.registry.set('forestInventory', bag);
      this.hint.setText('Coletou ' + nearest.amount + ' de ' + nearest.kind + '. Volte à fazenda para guardar os recursos.');
      const index = this.resources.indexOf(nearest);
      this.resources.splice(index, 1);
      this.resourceViews[index]?.destroy();
      this.resourceViews.splice(index, 1);
      return;
    }
    if (this.enemyActive && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.enemy.x, this.enemy.y) < 100) this.attack();
    else this.hint.setText('Nada para coletar por perto. Explore a clareira.');
  }

  private attack(): void {
    if (!this.enemyActive || this.attackCooldown > 0) return;
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, this.enemy.x, this.enemy.y) > 105) {
      this.hint.setText('Aproxime-se do slime para atacar.');
      return;
    }
    this.attackCooldown = 550;
    this.enemyHp -= 5;
    this.enemy.setFillStyle(0xc88ad9);
    this.time.delayedCall(120, () => { if (this.enemyActive) this.enemy.setFillStyle(0x8a4b9a); });
    if (this.enemyHp <= 0) {
      this.enemyActive = false;
      this.enemy.destroy();
      const bag = (this.registry.get('forestInventory') as Record<string, number> | undefined) ?? {};
      bag.slime_gel = (bag.slime_gel ?? 0) + 1;
      this.registry.set('forestInventory', bag);
      this.hint.setText('Slime derrotado! Você encontrou gel viscoso. Volte à fazenda pela trilha sul.');
    }
  }

  private returnToFarm(): void {
    this.moveTarget = null;
    this.scene.stop();
    this.scene.resume('FarmScene');
  }
}
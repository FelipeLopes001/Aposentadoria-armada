import Phaser from 'phaser';
import { WorldCollisionSystem } from '../systems/WorldCollisionSystem';
import { SaveSystem } from '../systems/SaveSystem';
import { CRAFTING_RECIPES, COOKING_RECIPES, ITEM_NAMES, type RecipeDefinition } from '../data/recipes';

type Direction = 'up' | 'down' | 'left' | 'right';

export class HouseInteriorScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private direction: Direction = 'down';
  private moveTarget: { x: number; y: number } | null = null;
  private hint!: Phaser.GameObjects.Text;
  private feedback!: Phaser.GameObjects.Text;
  private stationPanel?: Phaser.GameObjects.DOMElement;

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
    this.add.text(625, 215, 'FOGÃO', { fontSize: '11px', color: '#fff0cf', backgroundColor: '#493326', padding: { x: 5, y: 3 } }).setOrigin(0.5);
    this.add.image(420, 245, 'farm-atlas-image', 'table').setDisplaySize(118, 86);
    this.add.image(250, 350, 'farm-atlas-image', 'workbench').setDisplaySize(118, 88).setDepth(10);
    this.add.text(250, 405, 'BANCADA DE CRAFTING', { fontSize: '11px', color: '#fff0cf', backgroundColor: '#493326', padding: { x: 5, y: 3 } }).setOrigin(0.5);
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
    collisions.addBlocker(250, 350, 100, 58);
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
      if (this.stationPanel) return;
      const targets = [
        { id: 'bed', x: 160, y: 145, radius: 78 },
        { id: 'stove', x: 625, y: 150, radius: 64 },
        { id: 'workbench', x: 250, y: 350, radius: 82 },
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
      { id: 'workbench', x: 250, y: 350 }, { id: 'shelf', x: 520, y: 390 },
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
      this.openStation('stove');
      return;
    } else if (id === 'workbench') {
      this.openStation('workbench');
      return;
    } else if (id === 'shelf') {
      this.openRecipeBook();
      return;
    }
    SaveSystem.write(save);
  }


  private openStation(station: 'workbench' | 'stove'): void {
    if (this.stationPanel) return;
    const title = station === 'workbench' ? 'BANCADA DE CRAFTING' : 'COZINHA — FOGÃO';
    const recipes = station === 'workbench' ? CRAFTING_RECIPES : COOKING_RECIPES;
    const save = SaveSystem.load();
    if (!save) { this.feedback.setText('Salvamento indisponível.'); return; }
    const recipeButtons = recipes.map(recipe => {
      const ingredients = recipe.ingredients.map(i => {
        const have = save.inventory[i.itemId] ?? 0;
        return ITEM_NAMES[i.itemId] + ': ' + have + '/' + i.amount;
      }).join(' · ');
      return '<button class="station-recipe" data-recipe="' + recipe.id + '">' +
        '<b>' + recipe.name + '</b><small>' + recipe.description + '</small><small>' + ingredients + '</small>' +
        '<span>Produz: ' + recipe.output.amount + ' × ' + ITEM_NAMES[recipe.output.itemId] + '</span></button>';
    }).join('');
    const grid = station === 'workbench'
      ? '<div class="craft-grid">' + Array.from({ length: 9 }, (_, i) => '<div class="craft-cell" data-cell="' + i + '">·</div>').join('') + '</div>'
      : '<div class="cooking-note">Escolha uma receita conhecida. Os ingredientes só são consumidos quando o preparo é confirmado.</div>';
    this.stationPanel = this.add.dom(400, 300).createFromHTML(
      '<section class="station-panel"><header><strong>' + title + '</strong><button data-close="1" aria-label="Fechar">×</button></header>' +
      '<p class="station-subtitle">Inventário e materiais são compartilhados com a fazenda e salvos automaticamente.</p>' +
      grid + '<div class="station-recipes">' + recipeButtons + '</div><p class="station-feedback" data-feedback>Selecione uma receita.</p></section>'
    ).setScrollFactor(0).setDepth(3000);
    this.stationPanel.addListener('click');
    this.stationPanel.on('click', (event: Event) => {
      event.stopPropagation();
      const target = event.target as HTMLElement;
      if (target.closest('[data-close]')) { this.closeStation(); return; }
      const recipeId = target.closest<HTMLElement>('[data-recipe]')?.dataset.recipe;
      if (!recipeId) return;
      const recipe = recipes.find(item => item.id === recipeId);
      if (!recipe) return;
      if (station === 'workbench' && recipe.grid) {
        const cells = this.stationPanel?.getChildByID('unused');
        void cells;
        this.stationPanel?.node.querySelectorAll<HTMLElement>('[data-cell]').forEach(cell => {
          const index = Number(cell.dataset.cell);
          const itemId = recipe.grid?.[index];
          cell.textContent = itemId ? (ITEM_NAMES[itemId] ?? itemId).slice(0, 3) : '·';
          cell.classList.toggle('filled', Boolean(itemId));
        });
      }
      const result = this.craftOrCook(recipe);
      const feedback = this.stationPanel?.node.querySelector<HTMLElement>('[data-feedback]');
      if (feedback) feedback.textContent = result;
      if (result.startsWith('Concluído')) this.refreshStationMaterials(station);
    });
  }

  private refreshStationMaterials(station: 'workbench' | 'stove'): void {
    const save = SaveSystem.load();
    if (!save || !this.stationPanel) return;
    const recipes = station === 'workbench' ? CRAFTING_RECIPES : COOKING_RECIPES;
    recipes.forEach(recipe => {
      const button = this.stationPanel?.node.querySelector<HTMLElement>('[data-recipe="' + recipe.id + '"]');
      if (!button) return;
      const line = recipe.ingredients.map(i => ITEM_NAMES[i.itemId] + ': ' + (save.inventory[i.itemId] ?? 0) + '/' + i.amount).join(' · ');
      const small = button.querySelectorAll('small')[1];
      if (small) small.textContent = line;
    });
  }

  private craftOrCook(recipe: RecipeDefinition): string {
    const save = SaveSystem.load();
    if (!save) return 'Não foi possível carregar o inventário.';
    const missing = recipe.ingredients.filter(i => (save.inventory[i.itemId] ?? 0) < i.amount);
    if (missing.length) {
      return 'Materiais insuficientes: ' + missing.map(i => ITEM_NAMES[i.itemId] + ' (' + (save.inventory[i.itemId] ?? 0) + '/' + i.amount + ')').join(', ') + '.';
    }
    recipe.ingredients.forEach(i => { save.inventory[i.itemId] = (save.inventory[i.itemId] ?? 0) - i.amount; });
    save.inventory[recipe.output.itemId] = (save.inventory[recipe.output.itemId] ?? 0) + recipe.output.amount;
    SaveSystem.write(save);
    return 'Concluído: ' + recipe.output.amount + ' × ' + ITEM_NAMES[recipe.output.itemId] + '.';
  }

  private openRecipeBook(): void {
    if (this.stationPanel) return;
    const crafting = CRAFTING_RECIPES.map(r => '<li><b>' + r.name + '</b> — ' + r.ingredients.map(i => ITEM_NAMES[i.itemId] + ' × ' + i.amount).join(' + ') + '</li>').join('');
    const cooking = COOKING_RECIPES.map(r => '<li><b>' + r.name + '</b> — ' + r.ingredients.map(i => ITEM_NAMES[i.itemId] + ' × ' + i.amount).join(' + ') + '</li>').join('');
    this.stationPanel = this.add.dom(400, 300).createFromHTML(
      '<section class="station-panel"><header><strong>LIVRO DE RECEITAS E PROJETOS</strong><button data-close="1">×</button></header>' +
      '<h4>Fabricação</h4><ul>' + crafting + '</ul><h4>Culinária</h4><ul>' + cooking + '</ul>' +
      '<p class="station-subtitle">Conhecer uma receita não substitui materiais ou proficiência para projetos avançados.</p></section>'
    ).setScrollFactor(0).setDepth(3000);
    this.stationPanel.addListener('click');
    this.stationPanel.on('click', (event: Event) => {
      event.stopPropagation();
      if ((event.target as HTMLElement).closest('[data-close]')) this.closeStation();
    });
  }

  private closeStation(): void {
    this.stationPanel?.destroy();
    this.stationPanel = undefined;
  }
\n  private tryExit(): void {
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, 400, 535) > 112) {
      this.hint.setText('Chegue perto da porta para sair.');
      return;
    }
    this.scene.stop();
    this.scene.resume('FarmScene');
  }
}

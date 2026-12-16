import Phaser from 'phaser';
import { WorldCollisionSystem } from '../systems/WorldCollisionSystem';
import type { SaveService } from '../application/save/SaveService';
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
  private saveService!: SaveService;
  private stateReady = false;

  constructor() { super('HouseInteriorScene'); }

  create(): void {
    this.saveService = this.registry.get('saveService') as SaveService;
    void this.saveService.initialize().then(report => {
      this.stateReady = true;
      if (report.invalid || report.futureVersion || report.conflicts || report.failed) {
        this.feedback?.setText('Alguns salvamentos legados foram preservados sem alteração. Consulte o relatório de migração.');
      }
    }).catch(error => {
      this.stateReady = true;
      this.feedback?.setText('Falha ao inicializar os salvamentos: ' + (error instanceof Error ? error.message : 'erro desconhecido'));
    });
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
    const book = this.add.graphics().setDepth(12);
    book.fillStyle(0x5a3827, 1); book.fillRoundedRect(238, 122, 30, 22, 3);
    book.fillStyle(0xe7d39c, 1); book.fillRect(242, 125, 11, 16); book.fillRect(255, 125, 10, 16);
    this.add.text(253, 105, 'LIVRO', { fontSize: '10px', color: '#fff0cf', backgroundColor: '#493326', padding: { x: 4, y: 2 } }).setOrigin(0.5);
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
        { id: 'book', x: 253, y: 135, radius: 38 },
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
      { id: 'bed', x: 160, y: 145 }, { id: 'book', x: 253, y: 135 }, { id: 'stove', x: 625, y: 150 },
      { id: 'workbench', x: 250, y: 350 }, { id: 'shelf', x: 520, y: 390 },
      { id: 'door', x: 400, y: 535 }
    ];
    const nearest = targets.map(target => ({ ...target, distance: Phaser.Math.Distance.Between(this.player.x, this.player.y, target.x, target.y) }))
      .sort((a, b) => a.distance - b.distance)[0];
    if (nearest && nearest.distance <= 112) this.useObject(nearest.id);
    else this.feedback.setText('Aproxime-se de um móvel ou da porta para interagir.');
  }

  private async useObject(id: string): Promise<void> {
    if (id === 'door') { this.tryExit(); return; }
    if (!this.stateReady) { this.feedback.setText('Aguarde o carregamento do salvamento.'); return; }
    const envelope = await this.saveService.load(1);
    const save = envelope?.state;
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
      await this.openStation('stove');
      return;
    } else if (id === 'workbench') {
      await this.openStation('workbench');
      return;
    } else if (id === 'shelf' || id === 'book') {
      this.openRecipeBook();
      return;
    }
    await this.saveService.save(1, save);
  }


  private async openStation(station: 'workbench' | 'stove'): Promise<void> {
    if (this.stationPanel) return;
    const title = station === 'workbench' ? 'BANCADA DE CRAFTING' : 'COZINHA — FOGÃO';
    const recipes = station === 'workbench' ? CRAFTING_RECIPES : COOKING_RECIPES;
    const envelope = await this.saveService.load(1);
    const save = envelope?.state;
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
      grid + '<div class="station-recipes">' + recipeButtons + '</div>' +
      (station === 'stove' ? '<div class="cooking-actions"><button data-consume="simple_meal">Comer refeição simples</button><button data-consume="herb_soup">Comer sopa de ervas</button></div>' : '') +
      '<p class="station-feedback" data-feedback>Selecione uma receita.</p></section>'
    ).setScrollFactor(0).setDepth(3000);
    this.stationPanel.addListener('click');
    this.stationPanel.on('click', async (event: Event) => {
      event.stopPropagation();
      const target = event.target as HTMLElement;
      if (target.closest('[data-close]')) { this.closeStation(); return; }
      const food = target.closest<HTMLElement>('[data-consume]')?.dataset.consume;
      if (food) {
        const feedback = this.stationPanel?.node.querySelector<HTMLElement>('[data-feedback]');
        const result = await this.consumeFood(food);
        if (feedback) feedback.textContent = result;
        return;
      }
      const recipeId = target.closest<HTMLElement>('[data-recipe]')?.dataset.recipe;
      if (!recipeId) return;
      const recipe = recipes.find(item => item.id === recipeId);
      if (!recipe) return;
      if (station === 'workbench' && recipe.grid) {
        this.stationPanel?.node.querySelectorAll<HTMLElement>('[data-cell]').forEach(cell => {
          const index = Number(cell.dataset.cell);
          const itemId = recipe.grid?.[index];
          cell.textContent = itemId ? (ITEM_NAMES[itemId] ?? itemId).slice(0, 3) : '·';
          cell.classList.toggle('filled', Boolean(itemId));
        });
      }
      const result = await this.craftOrCook(recipe);
      const feedback = this.stationPanel?.node.querySelector<HTMLElement>('[data-feedback]');
      if (feedback) feedback.textContent = result;
      if (result.startsWith('Concluído')) void this.refreshStationMaterials(station);
    });
  }

  private async refreshStationMaterials(station: 'workbench' | 'stove'): Promise<void> {
    const envelope = await this.saveService.load(1);
    const save = envelope?.state;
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

  private async craftOrCook(recipe: RecipeDefinition): Promise<string> {
    try {
      await this.saveService.update(1, current => {
        if (!current) throw new Error('Não foi possível carregar o inventário.');
        const save = structuredClone(current);
        const missing = recipe.ingredients.filter(i => (save.inventory[i.itemId] ?? 0) < i.amount);
        if (missing.length) {
          throw new Error('Materiais insuficientes: ' + missing.map(i => ITEM_NAMES[i.itemId] + ' (' + (save.inventory[i.itemId] ?? 0) + '/' + i.amount + ')').join(', ') + '.');
        }
        recipe.ingredients.forEach(i => { save.inventory[i.itemId] = (save.inventory[i.itemId] ?? 0) - i.amount; });
        save.inventory[recipe.output.itemId] = (save.inventory[recipe.output.itemId] ?? 0) + recipe.output.amount;
        return save;
      });
      return 'Concluído: ' + recipe.output.amount + ' × ' + ITEM_NAMES[recipe.output.itemId] + '.';
    } catch (error) {
      return error instanceof Error ? error.message : 'Não foi possível concluir a fabricação.';
    }
  }


  private async consumeFood(itemId: string): Promise<string> {
    try {
      const envelope = await this.saveService.update(1, current => {
        if (!current) throw new Error('Não foi possível carregar o salvamento.');
        const save = structuredClone(current);
        if ((save.inventory[itemId] ?? 0) < 1) throw new Error('Você não possui ' + (ITEM_NAMES[itemId] ?? itemId) + '.');
        save.inventory[itemId] = (save.inventory[itemId] ?? 0) - 1;
        if (itemId === 'simple_meal') {
          save.player.stamina = Math.min(100, save.player.stamina + 25);
          save.player.health = Math.min(100, save.player.health + 5);
        } else {
          save.player.stamina = Math.min(100, save.player.stamina + 35);
          save.player.health = Math.min(100, save.player.health + 20);
        }
        return save;
      });
      return 'Você consumiu ' + ITEM_NAMES[itemId] + '. Saúde: ' + envelope.state.player.health + '/100 · Vigor: ' + envelope.state.player.stamina + '/100.';
    } catch (error) {
      return error instanceof Error ? error.message : 'Não foi possível consumir o item.';
    }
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

  private tryExit(): void {
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, 400, 535) > 112) {
      this.hint.setText('Chegue perto da porta para sair.');
      return;
    }
    this.scene.stop();
    this.scene.resume('FarmScene');
  }
}

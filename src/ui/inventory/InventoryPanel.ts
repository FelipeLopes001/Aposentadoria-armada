import Phaser from 'phaser';
import type { GameState } from '../../domain/save/GameState';

type Category = 'all' | 'seeds' | 'produce' | 'materials' | 'other';

export class InventoryPanel {
  private readonly element: Phaser.GameObjects.DOMElement;
  private openState = false;
  private search = '';
  private category: Category = 'all';
  private readonly favorites = new Set<string>();

  constructor(scene: Phaser.Scene) {
    this.element = scene.add.dom(scene.scale.width / 2, scene.scale.height / 2)
      .createFromHTML('<section class="inventory-panel" data-testid="inventory-panel" hidden></section>')
      .setScrollFactor(0).setDepth(2000);
    this.element.addListener('click');
    this.element.addListener('input');
    this.element.addListener('change');
    this.element.on('click', (event: Event) => {
      const target = event.target as HTMLElement;
      if (target.closest('[data-close]')) this.close();
      const favorite = target.closest<HTMLElement>('[data-favorite]');
      if (favorite?.dataset.favorite) {
        const id = favorite.dataset.favorite;
        this.favorites.has(id) ? this.favorites.delete(id) : this.favorites.add(id);
        this.renderItems(this.currentItems);
      }
    });
    this.element.on('input', (event: Event) => {
      const target = event.target as HTMLInputElement;
      if (target.matches('[data-search]')) { this.search = target.value; this.renderItems(this.currentItems); }
    });
    this.element.on('change', (event: Event) => {
      const target = event.target as HTMLSelectElement;
      if (target.matches('[data-category]')) { this.category = target.value as Category; this.renderItems(this.currentItems); }
    });
    this.currentItems = {};
  }

  private currentItems: Record<string, number>;

  open(state: GameState): void {
    this.openState = true;
    this.currentItems = { ...state.inventory };
    this.search = '';
    this.category = 'all';
    this.render();
  }

  close(): void {
    this.openState = false;
    const panel = this.element.node.querySelector<HTMLElement>('[data-testid="inventory-panel"]');
    if (panel) panel.hidden = true;
  }

  isOpen(): boolean { return this.openState; }

  layout(width: number, height: number): void { this.element.setPosition(width / 2, height / 2); }

  destroy(): void { this.element.destroy(); }

  private render(): void {
    const panel = this.element.node.querySelector<HTMLElement>('[data-testid="inventory-panel"]');
    if (!panel) return;
    panel.hidden = !this.openState;
    panel.innerHTML = `<header><strong>Inventário</strong><button type="button" data-close aria-label="Fechar inventário">×</button></header>
      <label class="inventory-search">Buscar item <input data-search type="search" value="${this.escape(this.search)}" placeholder="Nome ou identificador"></label>
      <label class="inventory-category">Categoria <select data-category>
        <option value="all" ${this.category === 'all' ? 'selected' : ''}>Todas</option>
        <option value="seeds" ${this.category === 'seeds' ? 'selected' : ''}>Sementes</option>
        <option value="produce" ${this.category === 'produce' ? 'selected' : ''}>Produtos</option>
        <option value="materials" ${this.category === 'materials' ? 'selected' : ''}>Materiais</option>
        <option value="other" ${this.category === 'other' ? 'selected' : ''}>Outros</option>
      </select></label><p class="inventory-count"></p><div class="inventory-items"></div>`;
    this.renderItems(this.currentItems);
  }

  private renderItems(items: Record<string, number>): void {
    const root = this.element.node.querySelector<HTMLElement>('.inventory-items');
    if (!root) return;
    const entries = Object.entries(items).filter(([id, quantity]) => {
      if (quantity <= 0) return false;
      const query = this.search.trim().toLowerCase();
      if (query && !id.toLowerCase().includes(query)) return false;
      if (this.category === 'seeds') return id.includes('seed');
      if (this.category === 'produce') return !id.includes('seed') && !['wood','stone','herb','slime_gel'].includes(id);
      if (this.category === 'materials') return ['wood','stone','herb','slime_gel'].includes(id);
      if (this.category === 'other') return !id.includes('seed') && !['wood','stone','herb','slime_gel'].includes(id);
      return true;
    }).sort(([a], [b]) => a.localeCompare(b));
    const count = this.element.node.querySelector<HTMLElement>('.inventory-count');
    if (count) count.textContent = `${entries.length} tipos de item · quantidades do salvamento atual`;
    root.innerHTML = entries.length ? entries.map(([id, quantity]) =>
      `<article class="inventory-item"><span>${this.escape(id.replaceAll('_', ' '))}</span><b>${quantity}</b><button type="button" data-favorite="${this.escape(id)}" aria-label="Favoritar ${this.escape(id)}">${this.favorites.has(id) ? '★' : '☆'}</button></article>`
    ).join('') : '<p class="inventory-empty">Nenhum item corresponde ao filtro.</p>';
  }

  private escape(value: string): string {
    return value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);
  }
}

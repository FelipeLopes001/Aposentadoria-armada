import Phaser from 'phaser';
import { TOOLS, type ToolId } from '../../data/tools';

export class Quickbar {
  private readonly element: Phaser.GameObjects.DOMElement;
  private selected: ToolId;
  private readonly onSelect: (tool: ToolId) => void;
  private readonly onInventory: () => void;

  constructor(scene: Phaser.Scene, initial: string, onSelect: (tool: ToolId) => void, onInventory: () => void) {
    this.selected = TOOLS.some(tool => tool.id === initial) ? initial as ToolId : 'hand';
    this.onSelect = onSelect;
    this.onInventory = onInventory;
    this.element = scene.add.dom(0, 0).createFromHTML(this.markup())
      .setOrigin(0.5, 1).setScrollFactor(0).setDepth(1200);
    this.element.addListener('click');
    this.element.on('click', (event: Event) => {
      if ((event.target as HTMLElement).closest('[data-action="inventory"]')) { this.onInventory(); return; }
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-tool]');
      if (!button) return;
      const tool = TOOLS.find(item => item.id === button.dataset.tool);
      if (tool) this.select(tool.id);
    });
    this.layout(scene.scale.width, scene.scale.height);
  }

  select(tool: ToolId): void {
    this.selected = tool;
    this.element.node.querySelectorAll<HTMLElement>('[data-tool]').forEach(button => {
      button.classList.toggle('active', button.dataset.tool === tool);
    });
    this.onSelect(tool);
  }

  selectIndex(index: number): void {
    const tool = TOOLS[index];
    if (tool) this.select(tool.id);
  }

  getSelectedIndex(): number { return TOOLS.findIndex(tool => tool.id === this.selected); }

  layout(width: number, height: number): void {
    this.element.setPosition(width / 2, height - 12);
  }

  destroy(): void { this.element.destroy(); }

  private markup(): string {
    const slots = Array.from({ length: 9 }, (_, index) => {
      const tool = TOOLS[index];
      return tool
        ? `<button type="button" class="tool-slot${tool.id === this.selected ? ' active' : ''}" data-tool="${tool.id}" aria-label="${tool.label}" title="${tool.description}"><span>${tool.icon}</span><small>${index + 1}</small></button>`
        : `<button type="button" class="tool-slot empty" disabled aria-label="Espaço vazio ${index + 1}"><span>—</span><small>${index + 1}</small></button>`;
    }).join('');
    return `<nav class="game-toolbar" aria-label="Barra rápida"><div class="tool-slots">${slots}</div><button type="button" class="interact-slot" data-action="inventory" aria-label="Abrir inventário"><span>▣</span><small>Bolsa</small></button></nav>`;
  }
}

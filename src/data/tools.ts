export type ToolId = 'hand' | 'hoe' | 'watering-can' | 'axe' | 'pickaxe' | 'sword' | 'seed-bag';
export interface ToolDefinition { id: ToolId; label: string; icon: string; description: string; }
export const TOOLS: ToolDefinition[] = [
  { id: 'hand', label: 'Mão', icon: '✋', description: 'Interagir e recolher itens.' },
  { id: 'hoe', label: 'Enxada', icon: '⛏', description: 'Preparar o solo para plantio.' },
  { id: 'watering-can', label: 'Regador', icon: '♧', description: 'Regar um canteiro preparado.' },
  { id: 'axe', label: 'Machado', icon: '🪓', description: 'Ferramenta de corte.' },
  { id: 'pickaxe', label: 'Picareta', icon: '⚒', description: 'Ferramenta de mineração.' },
  { id: 'sword', label: 'Espada', icon: '⚔', description: 'Arma de combate.' },
  { id: 'seed-bag', label: 'Sementes', icon: '🌱', description: 'Plantar sementes em solo preparado.' }
];
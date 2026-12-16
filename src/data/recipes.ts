export interface RecipeIngredient { itemId: string; amount: number; }
export interface RecipeDefinition {
  id: string;
  name: string;
  description: string;
  station: 'workbench' | 'stove';
  ingredients: RecipeIngredient[];
  output: { itemId: string; amount: number };
  grid?: (string | null)[];
  unlock: 'known';
}

export const ITEM_NAMES: Record<string, string> = {
  wood: 'Madeira', stone: 'Pedra', herb: 'Erva', slime_gel: 'Gel de slime',
  turnip_seed: 'Semente de nabo', turnip: 'Nabo', wood_plank: 'Tábua',
  fence_piece: 'Peça de cerca', storage_chest: 'Baú', simple_meal: 'Refeição simples',
  herb_soup: 'Sopa de ervas'
};

export const CRAFTING_RECIPES: RecipeDefinition[] = [
  { id: 'wood_plank', name: 'Tábua', description: 'Uma tábua serrada para projetos básicos.', station: 'workbench',
    ingredients: [{ itemId: 'wood', amount: 2 }], output: { itemId: 'wood_plank', amount: 1 },
    grid: ['wood', null, null, null, 'wood', null, null, null, null], unlock: 'known' },
  { id: 'fence_piece', name: 'Peça de cerca', description: 'Segmento simples para reparar ou ampliar cercas.', station: 'workbench',
    ingredients: [{ itemId: 'wood', amount: 3 }], output: { itemId: 'fence_piece', amount: 1 },
    grid: ['wood', 'wood', 'wood', null, null, null, null, null, null], unlock: 'known' },
  { id: 'storage_chest', name: 'Baú simples', description: 'Um recipiente para organizar materiais.', station: 'workbench',
    ingredients: [{ itemId: 'wood_plank', amount: 4 }, { itemId: 'stone', amount: 2 }], output: { itemId: 'storage_chest', amount: 1 },
    grid: ['wood_plank', 'wood_plank', 'wood_plank', 'wood_plank', null, 'wood_plank', 'stone', 'stone', null], unlock: 'known' }
];

export const COOKING_RECIPES: RecipeDefinition[] = [
  { id: 'simple_meal', name: 'Refeição simples', description: 'Um prato básico que recupera vigor.', station: 'stove',
    ingredients: [{ itemId: 'turnip', amount: 1 }], output: { itemId: 'simple_meal', amount: 1 }, unlock: 'known' },
  { id: 'herb_soup', name: 'Sopa de ervas', description: 'Uma sopa leve feita com nabo e ervas.', station: 'stove',
    ingredients: [{ itemId: 'turnip', amount: 1 }, { itemId: 'herb', amount: 1 }],
    output: { itemId: 'herb_soup', amount: 1 }, unlock: 'known' }
];

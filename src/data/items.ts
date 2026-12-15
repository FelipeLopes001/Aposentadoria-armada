export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';
export type MagicElement = 'water' | 'earth' | 'wind' | 'fire' | 'nature' | 'lightning' | 'ice' | 'light' | 'shadow' | 'crystal';
export type ItemSlot = 'weapon' | 'head' | 'body' | 'accessory' | 'tool' | 'decoration' | 'material' | 'consumable';
export interface PassiveEffect { id: string; name: string; description: string; stat?: string; value?: number; trigger?: string; }
export interface ItemDefinition {
  id: string; name: string; description: string; rarity: Rarity; slot: ItemSlot;
  baseStats?: Record<string, number>; passives: PassiveEffect[];
  infusion?: { element: MagicElement; tier: number; stability: number } | null;
  tags: string[];
}
export interface InfusionRecipe {
  id: string; element: MagicElement; requiredCatalysts: string[]; requiredSkill: number;
  allowedSlots: ItemSlot[]; resultPassivePool: string[];
}
export const RARITY_ORDER: Rarity[] = ['common','uncommon','rare','epic','legendary','mythic'];

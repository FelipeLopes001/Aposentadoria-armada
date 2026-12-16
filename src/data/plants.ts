import type { Rarity, MagicElement } from './items';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter' | 'all';
export type PlantKind = 'crop' | 'flower' | 'tree' | 'shrub' | 'mushroom' | 'magical';
export interface PlantDefinition {
  id: string; name: string; kind: PlantKind; rarity: Rarity; seasons: Season[];
  growthDays: number; regrows: boolean; waterPerDay: number; harvest: { itemId: string; min: number; max: number }[];
  saleValue: number; uses: string[]; magical: boolean; elements: MagicElement[];
  traits: string[]; mutationSource?: 'miasma' | 'energy' | 'hybrid'; description: string;
}

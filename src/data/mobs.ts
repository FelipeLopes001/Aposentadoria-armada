import type { Rarity, MagicElement } from './items';
export type MobDisposition = 'hostile' | 'neutral' | 'shy' | 'territorial';
export type MobRole = 'scout' | 'bruiser' | 'ranged' | 'support' | 'guardian' | 'boss' | 'farm-helper';
export interface MobDefinition {
  id: string; name: string; rarity: Rarity; habitat: string[]; disposition: MobDisposition;
  roles: MobRole[]; elements: MagicElement[]; tameable: boolean;
  taming?: { preferredGifts: string[]; habitatRequirement?: string; trustStages: string[] };
  combat: { health: number; attack: number; defense: number; moves: string[] };
  farmUtility?: { task: string; output?: string; efficiency: number };
  drops: { itemId: string; chance: number; min: number; max: number }[];
  description: string;
}

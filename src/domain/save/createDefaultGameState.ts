import type { GameState } from './GameState';

export function createDefaultGameState(): GameState {
  return {
    player: { x: 26 * 32, y: 21 * 32, facing: 'down', health: 100, stamina: 100 },
    world: { day: 1, season: 'spring', hour: 7, minute: 0, weather: 'sunny' },
    farm: { tilled: [], watered: [], crops: {} },
    selectedTool: 'hand',
    inventory: { turnip_seed: 8, turnip: 0, wood: 0, stone: 0, herb: 0, slime_gel: 0 },
    money: 250,
    vehicle: { x: 36 * 32, y: 11 * 32, fuel: 100, upgrades: [] },
    skills: {},
    house: { stage: 1, unlockedRooms: ['main'], storage: {} },
    animals: [],
    creatures: [],
    spirits: []
  };
}

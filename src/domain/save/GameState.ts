export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Facing = 'up' | 'down' | 'left' | 'right';
export type Weather = 'sunny' | 'rain' | 'wind' | 'storm';
export type CreatureAssignment = 'home' | 'farm' | 'companion' | 'rest';

export interface GameState {
  player: {
    x: number;
    y: number;
    facing: Facing;
    health: number;
    stamina: number;
  };
  world: {
    day: number;
    season: Season;
    hour: number;
    minute: number;
    weather: Weather;
  };
  farm: {
    tilled: string[];
    watered: string[];
    crops: Record<string, { plantId: string; plantedDay: number; growth: number }>;
  };
  selectedTool: string;
  inventory: Record<string, number>;
  money: number;
  vehicle: {
    x: number;
    y: number;
    fuel: number;
    upgrades: string[];
  };
  skills: Record<string, number>;
  house: {
    stage: number;
    unlockedRooms: string[];
    storage: Record<string, number>;
  };
  animals: Array<{
    id: string;
    speciesId: string;
    name: string;
    health: number;
    happiness: number;
    fed: boolean;
  }>;
  creatures: Array<{
    id: string;
    speciesId: string;
    trust: number;
    assignment: CreatureAssignment;
  }>;
  spirits: Array<{
    spiritId: string;
    pactLevel: number;
    active: boolean;
    sanctuaryId: string;
  }>;
}

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export interface SaveData {
  version: 2;
  player: { x: number; y: number; facing: 'up' | 'down' | 'left' | 'right'; health: number; stamina: number };
  world: { day: number; season: Season; hour: number; minute: number; weather: 'sunny' | 'rain' | 'wind' | 'storm' };
  farm: { tilled: string[]; watered: string[]; crops: Record<string, { plantId: string; plantedDay: number; growth: number }> };
  selectedTool: string;
  inventory: Record<string, number>;
  money: number;
  vehicle: { x: number; y: number; fuel: number; upgrades: string[] };
  skills: Record<string, number>;
  house: { stage: number; unlockedRooms: string[]; storage: Record<string, number> };
  animals: Array<{ id: string; speciesId: string; name: string; health: number; happiness: number; fed: boolean }>;
  creatures: Array<{ id: string; speciesId: string; trust: number; assignment: 'home' | 'farm' | 'companion' | 'rest' }>;
  spirits: Array<{ spiritId: string; pactLevel: number; active: boolean; sanctuaryId: string }>;
  updatedAt: string;
}
const PREFIX = 'aposentadoria-armada:save:';
const ACTIVE_SLOT = PREFIX + 'slot-1';
const BACKUP_SLOT = PREFIX + 'slot-1:backup';
const validObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function migrate(raw: unknown): SaveData | null {
  if (!validObject(raw) || !validObject(raw.player) || !validObject(raw.world) || !validObject(raw.farm)) return null;
  const player = raw.player as Record<string, unknown>;
  const world = raw.world as Record<string, unknown>;
  const farm = raw.farm as Record<string, unknown>;
  if (typeof player.x !== 'number' || typeof player.y !== 'number') return null;
  const season = ['spring', 'summer', 'autumn', 'winter'].includes(String(world.season))
    ? world.season as Season : 'spring';
  return {
    version: 2,
    player: {
      x: player.x, y: player.y,
      facing: ['up', 'down', 'left', 'right'].includes(String(player.facing)) ? player.facing as SaveData['player']['facing'] : 'down',
      health: typeof player.health === 'number' ? player.health : 100,
      stamina: typeof player.stamina === 'number' ? player.stamina : 100
    },
    world: {
      day: typeof world.day === 'number' ? Math.max(1, world.day) : 1,
      season, hour: typeof world.hour === 'number' ? world.hour : 7,
      minute: typeof world.minute === 'number' ? world.minute : 0,
      weather: ['sunny', 'rain', 'wind', 'storm'].includes(String(world.weather)) ? world.weather as SaveData['world']['weather'] : 'sunny'
    },
    farm: {
      tilled: Array.isArray(farm.tilled) ? farm.tilled.filter((v): v is string => typeof v === 'string') : [],
      watered: Array.isArray(farm.watered) ? farm.watered.filter((v): v is string => typeof v === 'string') : [],
      crops: validObject(farm.crops) ? farm.crops as SaveData['farm']['crops'] : {}
    },
    selectedTool: typeof raw.selectedTool === 'string' ? raw.selectedTool : 'hand',
    inventory: validObject(raw.inventory) ? raw.inventory as Record<string, number> : { turnip_seed: 8, turnip: 0, wood: 0, stone: 0 },
    money: typeof raw.money === 'number' ? Math.max(0, raw.money) : 250,
    vehicle: validObject(raw.vehicle) ? raw.vehicle as SaveData['vehicle'] : { x: 36 * 32, y: 11 * 32, fuel: 100, upgrades: [] },
    skills: validObject(raw.skills) ? raw.skills as Record<string, number> : {},
    house: validObject(raw.house) ? raw.house as SaveData['house'] : { stage: 1, unlockedRooms: ['main'], storage: {} },
    animals: Array.isArray(raw.animals) ? raw.animals as SaveData['animals'] : [],
    creatures: Array.isArray(raw.creatures) ? raw.creatures as SaveData['creatures'] : [],
    spirits: Array.isArray(raw.spirits) ? raw.spirits as SaveData['spirits'] : [],
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString()
  };
}
export class SaveSystem {
  static load(slot = 1): SaveData | null {
    try {
      const key = PREFIX + 'slot-' + slot;
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const data = migrate(JSON.parse(raw) as unknown);
      if (!data) return null;
      if (data.version === 2 && JSON.parse(raw).version !== 2) this.write(data, slot);
      return data;
    } catch { return null; }
  }
  static write(data: SaveData, slot = 1): void {
    try {
      const key = PREFIX + 'slot-' + slot;
      const previous = localStorage.getItem(key);
      if (previous) localStorage.setItem(PREFIX + 'slot-' + slot + ':backup', previous);
      localStorage.setItem(key, JSON.stringify({ ...data, version: 2, updatedAt: new Date().toISOString() }));
    } catch (error) { console.error('Não foi possível salvar o jogo.', error); }
  }
  static export(slot = 1): string {
    const data = this.load(slot);
    if (!data) throw new Error('Não existe um salvamento válido neste slot.');
    return JSON.stringify(data, null, 2);
  }
  static import(serialized: string, slot = 1): boolean {
    try {
      const data = migrate(JSON.parse(serialized) as unknown);
      if (!data) return false;
      this.write(data, slot);
      return true;
    } catch { return false; }
  }
  static clear(slot = 1): void { localStorage.removeItem(PREFIX + 'slot-' + slot); }
}
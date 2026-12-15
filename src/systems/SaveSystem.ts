export interface SaveData {
  version: 1;
  player: { x: number; y: number; facing: 'up' | 'down' | 'left' | 'right' };
  world: { day: number; season: 'spring' | 'summer' | 'autumn' | 'winter'; hour: number; minute: number };
  farm: { tilled: string[]; watered: string[] };
  selectedTool: string;
  updatedAt: string;
}
const KEY = 'aposentadoria-armada:save:slot-1';
export class SaveSystem {
  static load(): SaveData | null {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as SaveData;
      if (parsed.version !== 1 || !parsed.player || !parsed.world || !parsed.farm) return null;
      return parsed;
    } catch { return null; }
  }
  static write(data: SaveData): void {
    try { localStorage.setItem(KEY, JSON.stringify({ ...data, updatedAt: new Date().toISOString() })); }
    catch (error) { console.error('Não foi possível salvar o jogo.', error); }
  }
  static clear(): void { localStorage.removeItem(KEY); }
}
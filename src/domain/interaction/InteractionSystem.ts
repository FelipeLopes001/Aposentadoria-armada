export interface InteractionTarget {
  id: string;
  x: number;
  y: number;
  range: number;
  label: string;
  enabled: boolean;
}

export interface InteractionCandidate extends InteractionTarget {
  distance: number;
}

export class InteractionSystem {
  private readonly targets = new Map<string, InteractionTarget>();

  register(target: InteractionTarget): void {
    if (!target.id.trim()) throw new Error('Alvo de interação precisa de identificador.');
    if (!Number.isFinite(target.x) || !Number.isFinite(target.y) ||
        !Number.isFinite(target.range) || target.range < 0) {
      throw new Error('Posição ou alcance de interação inválido.');
    }
    this.targets.set(target.id, { ...target });
  }

  unregister(id: string): void { this.targets.delete(id); }

  findNearest(x: number, y: number): InteractionCandidate | null {
    const candidates: InteractionCandidate[] = [];
    for (const target of this.targets.values()) {
      if (!target.enabled) continue;
      const distance = Math.hypot(target.x - x, target.y - y);
      if (distance <= target.range) candidates.push({ ...target, distance });
    }
    candidates.sort((a, b) => a.distance - b.distance || a.id.localeCompare(b.id));
    return candidates[0] ?? null;
  }

  clear(): void { this.targets.clear(); }
}

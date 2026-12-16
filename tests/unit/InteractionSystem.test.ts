import { describe, expect, it } from 'vitest';
import { InteractionSystem } from '../../src/domain/interaction/InteractionSystem';

describe('InteractionSystem', () => {
  it('returns no target when the registry is empty or all targets are out of range', () => {
    const system = new InteractionSystem();
    expect(system.findNearest(0, 0)).toBeNull();
    system.register({ id: 'well', x: 100, y: 0, range: 20, label: 'Poço', enabled: true });
    expect(system.findNearest(0, 0)).toBeNull();
  });

  it('selects the nearest enabled target within its own interaction range', () => {
    const system = new InteractionSystem();
    system.register({ id: 'bench', x: 20, y: 0, range: 30, label: 'Bancada', enabled: true });
    system.register({ id: 'well', x: 10, y: 0, range: 15, label: 'Poço', enabled: true });
    system.register({ id: 'mailbox', x: 1, y: 0, range: 20, label: 'Correio', enabled: false });
    expect(system.findNearest(0, 0)?.id).toBe('well');
  });

  it('breaks equal-distance ties deterministically by stable identifier', () => {
    const system = new InteractionSystem();
    system.register({ id: 'z-target', x: 5, y: 0, range: 10, label: 'Z', enabled: true });
    system.register({ id: 'a-target', x: -5, y: 0, range: 10, label: 'A', enabled: true });
    expect(system.findNearest(0, 0)?.id).toBe('a-target');
  });

  it('supports unregistering and clearing targets', () => {
    const system = new InteractionSystem();
    system.register({ id: 'door', x: 0, y: 0, range: 10, label: 'Porta', enabled: true });
    system.unregister('door');
    expect(system.findNearest(0, 0)).toBeNull();
    system.register({ id: 'door', x: 0, y: 0, range: 10, label: 'Porta', enabled: true });
    system.clear();
    expect(system.findNearest(0, 0)).toBeNull();
  });

  it('rejects invalid targets', () => {
    const system = new InteractionSystem();
    expect(() => system.register({ id: '', x: 0, y: 0, range: 10, label: 'X', enabled: true })).toThrow();
    expect(() => system.register({ id: 'x', x: Number.NaN, y: 0, range: 10, label: 'X', enabled: true })).toThrow();
  });
});

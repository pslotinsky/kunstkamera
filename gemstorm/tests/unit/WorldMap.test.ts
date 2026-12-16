import { describe, expect, it } from 'vitest';

import { WorldFactory } from '@/core/WorldFactory';

const { map, generals } = new WorldFactory().create();

describe('WorldMap', () => {
  it('lists each owning house once, leaving neutral provinces out', () => {
    const owners = map.getOwners();
    const owned = map.provinces.filter((province) => province.family);

    expect(new Set(owners).size).toBe(owners.length);
    expect(owners).toEqual(
      expect.arrayContaining(owned.map((province) => province.family)),
    );
    expect(owners).not.toContain(undefined);
  });

  it('finds the province a lord governs, and none for a lord at court', () => {
    expect(map.getGovernedProvince(generals.getOrFail('Tharen'))?.name).toBe(
      'Whitehaven',
    );
    expect(
      map.getGovernedProvince(generals.getOrFail('Nemer')),
    ).toBeUndefined();
  });

  it('getProvince returns the province and throws on an unknown number', () => {
    expect(map.getProvince(10).name).toBe('Alderpass');
    expect(() => map.getProvince(31)).toThrow();
  });

  it('has symmetric neighbors: if A is a neighbor of B, B is a neighbor of A', () => {
    for (const province of map.provinces) {
      for (const neighbor of map.getNeighbors(province)) {
        expect(
          neighbor.isNeighbor(province),
          `${neighbor.number} should be a neighbor of ${province.number}`,
        ).toBe(true);
      }
    }
  });

  it('matches the connection counts in appendix A (§A.4)', () => {
    const appendixA4ConnectionCounts: Record<number, number> = {
      1: 2,
      2: 4,
      3: 5,
      4: 2,
      5: 5,
      6: 6,
      7: 5,
      8: 1,
      9: 4,
      10: 7,
      11: 6,
      12: 3,
      13: 3,
      14: 3,
      15: 6,
      16: 5,
      17: 6,
      18: 4,
      19: 4,
      20: 4,
      21: 3,
      22: 7,
      23: 5,
      24: 5,
      25: 3,
      26: 1,
      27: 4,
      28: 7,
      29: 3,
      30: 3,
    };

    for (const [number, count] of Object.entries(appendixA4ConnectionCounts)) {
      expect(
        map.getProvince(Number(number)).neighbors.length,
        `province ${number}`,
      ).toBe(count);
    }
  });
});

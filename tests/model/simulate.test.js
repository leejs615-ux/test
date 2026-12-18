import { describe, it, expect } from 'vitest';
import { simulate, percentile } from '../../server/model/simulate.js';
import { createRng, normal } from '../../server/model/rng.js';

const median = (xs) => percentile([...xs].sort((a, b) => a - b), 50);

describe('rng', () => {
  it('is deterministic per seed', () => {
    const a = createRng(7), b = createRng(7);
    expect([a(), a(), normal(a)]).toEqual([b(), b(), normal(b)]);
  });
});

describe('percentile', () => {
  it('interpolates linearly', () => {
    expect(percentile([0, 10], 50)).toBe(5);
    expect(percentile([1, 2, 3, 4, 5], 0)).toBe(1);
    expect(percentile([1, 2, 3, 4, 5], 100)).toBe(5);
  });
});

describe('simulate', () => {
  it('same seed gives same result', () => {
    const o = { s0: 100, drift: 0.001, vol: 0.02, days: 10, paths: 200, seed: 3 };
    expect(simulate(o)).toEqual(simulate(o));
  });

  it('zero vol and drift keeps all bands at s0', () => {
    const { bands } = simulate({ s0: 50, drift: 0, vol: 0, days: 5, paths: 100 });
    expect(bands).toHaveLength(6);
    for (const b of bands) for (const k of ['p5', 'p25', 'p50', 'p75', 'p95']) expect(b[k]).toBeCloseTo(50, 10);
  });

  it('median terminal follows exp(drift*days)', () => {
    const { terminal } = simulate({ s0: 100, drift: 0.001, vol: 0.02, days: 63, paths: 20000, seed: 11 });
    expect(Math.abs(median(terminal) / 100 / Math.exp(0.063) - 1)).toBeLessThan(0.02);
  });

  it('extreme negative drift keeps prices positive', () => {
    const { terminal, bands } = simulate({ s0: 100, drift: Math.log(0.5) / 21, vol: 0.05, days: 21, paths: 5000 });
    expect(Math.min(...terminal)).toBeGreaterThan(0);
    expect(bands.every((b) => b.p5 > 0)).toBe(true);
  });

  it('bands are monotone', () => {
    const { bands } = simulate({ s0: 100, drift: 0.0005, vol: 0.03, days: 30, paths: 2000 });
    for (const b of bands) {
      expect(b.p5).toBeLessThanOrEqual(b.p25);
      expect(b.p25).toBeLessThanOrEqual(b.p50);
      expect(b.p50).toBeLessThanOrEqual(b.p75);
      expect(b.p75).toBeLessThanOrEqual(b.p95);
    }
  });
});

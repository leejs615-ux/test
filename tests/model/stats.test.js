import { describe, it, expect } from 'vitest';
import { cleanSeries, logReturns, meanStd, alignByDate, regressBeta } from '../../server/model/stats.js';

describe('stats', () => {
  it('logReturns', () => {
    const r = logReturns([100, 110, 99]);
    expect(r).toHaveLength(2);
    expect(r[0]).toBeCloseTo(Math.log(1.1), 10);
    expect(r[1]).toBeCloseTo(Math.log(0.9), 10);
  });

  it('meanStd uses sample std', () => {
    expect(meanStd([1, 2, 3])).toEqual({ mean: 2, std: 1 });
  });

  it('cleanSeries drops zero/NaN closes and sorts by date', () => {
    const out = cleanSeries([
      { date: '2026-01-03', close: 10 },
      { date: '2026-01-01', close: 0 },
      { date: '2026-01-02', close: NaN },
      { date: '2026-01-04', close: Infinity },
      { date: '2026-01-02', close: 9 },
    ]);
    expect(out).toEqual([
      { date: '2026-01-02', close: 9 },
      { date: '2026-01-03', close: 10 },
    ]);
  });

  it('alignByDate keeps only common dates', () => {
    const a = [{ date: 'd1', close: 1 }, { date: 'd2', close: 2 }, { date: 'd3', close: 3 }];
    const b = [{ date: 'd2', close: 20 }, { date: 'd3', close: 30 }, { date: 'd4', close: 40 }];
    expect(alignByDate(a, b)).toEqual({ a: [2, 3], b: [20, 30] });
  });

  it('regressBeta recovers y = 2x + 0.001', () => {
    const x = [0.01, -0.02, 0.005, 0.03, -0.01, 0.0];
    const y = x.map((v) => 2 * v + 0.001);
    const { alpha, beta, residStd } = regressBeta(y, x);
    expect(beta).toBeCloseTo(2, 6);
    expect(alpha).toBeCloseTo(0.001, 6);
    expect(residStd).toBeCloseTo(0, 6);
  });
});

import { describe, it, expect } from 'vitest';
import { backtest } from '../../server/model/backtest.js';
import { synthPair } from '../helpers/synth.js';

describe('backtest', () => {
  it('90% band coverage on GBM data is reasonable', () => {
    const { stock, index } = synthPair({ n: 800, seed: 9 });
    const r = backtest({ stockBars: stock, indexBars: index, horizonDays: 21 });
    expect(r.samples).toBeGreaterThan(10);
    expect(r.coverage90).toBeGreaterThanOrEqual(0.75);
    expect(r.coverage90).toBeLessThanOrEqual(1);
  });

  it('returns null coverage with no samples', () => {
    const { stock, index } = synthPair({ n: 100 });
    expect(backtest({ stockBars: stock, indexBars: index, horizonDays: 63 })).toEqual({ coverage90: null, samples: 0 });
  });
});

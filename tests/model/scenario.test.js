import { describe, it, expect } from 'vitest';
import { estimate, runScenario } from '../../server/model/scenario.js';
import { synthPair } from '../helpers/synth.js';

const { stock, index } = synthPair({ n: 400, seed: 5 });

describe('estimate', () => {
  it('recovers beta ≈ 1.5', () => {
    const p = estimate(stock, index);
    expect(Math.abs(p.beta - 1.5)).toBeLessThan(0.15);
    expect(p.n).toBe(252);
  });

  it('throws INSUFFICIENT_HISTORY below 60 days', () => {
    const s = synthPair({ n: 59 });
    expect(() => estimate(s.stock, s.index)).toThrowError(expect.objectContaining({ code: 'INSUFFICIENT_HISTORY' }));
  });
});

describe('runScenario', () => {
  it('returns ordered bear/base/bull with probabilities summing to 1', () => {
    const r = runScenario({ stockBars: stock, indexBars: index, horizonDays: 63, conditions: {}, paths: 2000 });
    expect(r.scenarios.map((s) => s.key)).toEqual(['bear', 'base', 'bull']);
    expect(r.scenarios.map((s) => s.label)).toEqual(['약세', '기본', '강세']);
    const [bear, base, bull] = r.scenarios;
    expect(bear.high).toBeLessThanOrEqual(base.median);
    expect(base.median).toBeLessThanOrEqual(bull.low);
    expect(r.scenarios.reduce((s, x) => s + x.probability, 0)).toBeCloseTo(1, 10);
    expect(r.bands).toHaveLength(64);
    expect(r.conditional).toBe(false);
    expect(r.lastClose).toBe(stock.at(-1).close);
  });

  it('index up condition beats index down condition', () => {
    const up = runScenario({ stockBars: stock, indexBars: index, horizonDays: 63, conditions: { indexChangePct: 0.1 }, paths: 2000 });
    const dn = runScenario({ stockBars: stock, indexBars: index, horizonDays: 63, conditions: { indexChangePct: -0.1 }, paths: 2000 });
    expect(up.conditional).toBe(true);
    expect(up.scenarios[1].median).toBeGreaterThan(dn.scenarios[1].median);
    expect(up.scenarios[1].assumptions.some((a) => a.includes('+10.0%'))).toBe(true);
  });
});

describe('conditional assumptions', () => {
  it('discloses the stock-specific trend carried by alpha', () => {
    const r = runScenario({ stockBars: stock, indexBars: index, horizonDays: 63, conditions: { indexChangePct: 0 }, paths: 500 });
    expect(r.scenarios[1].assumptions.some((a) => a.startsWith('종목 고유 추세'))).toBe(true);
  });
});

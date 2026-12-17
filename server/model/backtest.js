import { cleanSeries } from './stats.js';
import { estimate } from './scenario.js';
import { simulate, percentile } from './simulate.js';

// 롤링 시점마다 그 이전 데이터만으로 무조건부 시뮬레이션 → 실제 종가가 [p5,p95] 안인지
export function backtest({ stockBars, indexBars, horizonDays, step = 21, window = 252, paths = 1000 }) {
  const stock = cleanSeries(stockBars);
  const index = cleanSeries(indexBars);
  let hits = 0;
  let samples = 0;
  for (let t = window; t + horizonDays < stock.length; t += step) {
    const past = stock.slice(0, t + 1);
    const cutoff = past.at(-1).date;
    const params = estimate(past, index.filter((b) => b.date <= cutoff), window);
    const { terminal } = simulate({ s0: past.at(-1).close, drift: params.mu, vol: params.sigma, days: horizonDays, paths, seed: t });
    const sorted = Float64Array.from(terminal).sort();
    const actual = stock[t + horizonDays].close;
    if (actual >= percentile(sorted, 5) && actual <= percentile(sorted, 95)) hits++;
    samples++;
  }
  return { coverage90: samples ? hits / samples : null, samples };
}

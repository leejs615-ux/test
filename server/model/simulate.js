import { createRng, normal } from './rng.js';

export const BAND_KEYS = [
  ['p5', 5],
  ['p25', 25],
  ['p50', 50],
  ['p75', 75],
  ['p95', 95],
];

// sorted: 오름차순 정렬된 배열, p: 0–100
export function percentile(sorted, p) {
  if (sorted.length === 0) return NaN;
  const idx = (p / 100) * (sorted.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

function bandsOf(values) {
  const s = Float64Array.from(values).sort();
  const out = {};
  for (const [k, p] of BAND_KEYS) out[k] = percentile(s, p);
  return out;
}

// drift: 일간 로그수익 평균, vol: 일간 로그수익 표준편차
export function simulate({ s0, drift, vol, days, paths = 5000, seed = 42 }) {
  const rng = createRng(seed);
  const prices = new Float64Array(paths).fill(s0);
  const bands = [bandsOf(prices)];
  for (let d = 1; d <= days; d++) {
    for (let i = 0; i < paths; i++) prices[i] *= Math.exp(drift + vol * normal(rng));
    bands.push(bandsOf(prices));
  }
  return { bands, terminal: Array.from(prices) };
}

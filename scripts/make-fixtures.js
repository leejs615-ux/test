// 샘플(합성) 일봉 데이터 생성: 실제 시세가 아님. 개발·테스트용.
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { createRng, normal } from '../server/model/rng.js';

const N = 500;
const END = '2026-12-16';
const out = new URL('../server/data/fixtures/', import.meta.url);
mkdirSync(out, { recursive: true });
const stocks = JSON.parse(readFileSync(new URL('../server/data/stocks.json', import.meta.url)));

function businessDatesEndingAt(end, n) {
  const dates = [];
  const d = new Date(end + 'T00:00:00Z');
  while (dates.length < n) {
    const wd = d.getUTCDay();
    if (wd !== 0 && wd !== 6) dates.unshift(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return dates;
}

const dates = businessDatesEndingAt(END, N);
const indexes = {
  KOSPI: { start: 2500, drift: 0.0003, vol: 0.011, seed: 101 },
  KOSDAQ: { start: 800, drift: 0.0001, vol: 0.014, seed: 202 },
};
const idxReturns = {};
for (const [name, cfg] of Object.entries(indexes)) {
  const rng = createRng(cfg.seed);
  const rets = [0];
  for (let i = 1; i < N; i++) rets.push(cfg.drift + cfg.vol * normal(rng));
  idxReturns[name] = rets;
  let p = cfg.start;
  const bars = rets.map((r, i) => ({ date: dates[i], close: +(p *= Math.exp(r)).toFixed(2) }));
  writeFileSync(new URL(`${name}.json`, out), JSON.stringify(bars));
}

stocks.forEach((s, k) => {
  const rng = createRng(1000 + k);
  const n = s.sample.days ?? N;
  const rets = idxReturns[s.market].slice(N - n);
  const raw = [];
  let p = 1;
  for (let i = 0; i < n; i++) {
    if (i > 0) p *= Math.exp(s.sample.beta * rets[i] + s.sample.noise * normal(rng));
    raw.push(p);
  }
  const scale = s.sample.price / raw.at(-1); // 마지막 가격을 sample.price에 맞춤
  const bars = raw.map((v, i) => ({ date: dates[N - n + i], close: Math.round(v * scale) }));
  writeFileSync(new URL(`${s.code}.json`, out), JSON.stringify(bars));
});
console.log(`fixtures: ${stocks.length} stocks + ${Object.keys(indexes).length} indexes`);

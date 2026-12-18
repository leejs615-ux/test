import { createRng, normal } from '../../server/model/rng.js';

// 영업일 날짜 n개 (2024-01-01부터, 주말 제외)
export function businessDates(n, start = '2024-01-01') {
  const out = [];
  const d = new Date(start + 'T00:00:00Z');
  while (out.length < n) {
    const wd = d.getUTCDay();
    if (wd !== 0 && wd !== 6) out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

// 지수 GBM + 종목 = beta×지수수익 + 잡음
export function synthPair({ n = 500, beta = 1.5, idxVol = 0.01, noise = 0.01, drift = 0.0002, seed = 1 } = {}) {
  const rng = createRng(seed);
  const dates = businessDates(n);
  let ip = 2500;
  let sp = 50000;
  const index = [];
  const stock = [];
  for (let i = 0; i < n; i++) {
    if (i > 0) {
      const ri = drift + idxVol * normal(rng);
      ip *= Math.exp(ri);
      sp *= Math.exp(beta * ri + noise * normal(rng));
    }
    index.push({ date: dates[i], close: ip });
    stock.push({ date: dates[i], close: sp });
  }
  return { stock, index };
}

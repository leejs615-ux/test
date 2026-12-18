// 순수 통계 함수. 시세 배열은 {date:'YYYY-MM-DD', close:number} 형식.

export function cleanSeries(bars) {
  const byDate = new Map();
  for (const b of bars) {
    if (b && Number.isFinite(b.close) && b.close > 0 && b.date) byDate.set(b.date, { date: b.date, close: b.close });
  }
  return [...byDate.values()].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

export function logReturns(closes) {
  const out = [];
  for (let i = 1; i < closes.length; i++) out.push(Math.log(closes[i] / closes[i - 1]));
  return out;
}

export function meanStd(xs) {
  const n = xs.length;
  if (n === 0) return { mean: 0, std: 0 };
  const mean = xs.reduce((s, v) => s + v, 0) / n;
  if (n < 2) return { mean, std: 0 };
  const varr = xs.reduce((s, v) => s + (v - mean) ** 2, 0) / (n - 1);
  return { mean, std: Math.sqrt(varr) };
}

export function alignByDate(a, b) {
  const bMap = new Map(b.map((x) => [x.date, x.close]));
  const outA = [];
  const outB = [];
  for (const x of a) {
    if (bMap.has(x.date)) {
      outA.push(x.close);
      outB.push(bMap.get(x.date));
    }
  }
  return { a: outA, b: outB };
}

export function regressBeta(y, x) {
  const n = Math.min(x.length, y.length);
  const mx = x.slice(0, n).reduce((s, v) => s + v, 0) / n;
  const my = y.slice(0, n).reduce((s, v) => s + v, 0) / n;
  let sxy = 0;
  let sxx = 0;
  for (let i = 0; i < n; i++) {
    sxy += (x[i] - mx) * (y[i] - my);
    sxx += (x[i] - mx) ** 2;
  }
  const beta = sxx > 0 ? sxy / sxx : 0;
  const alpha = my - beta * mx;
  const resid = [];
  for (let i = 0; i < n; i++) resid.push(y[i] - alpha - beta * x[i]);
  const dof = Math.max(n - 2, 1);
  const residStd = Math.sqrt(resid.reduce((s, v) => s + v * v, 0) / dof);
  return { alpha, beta, residStd };
}

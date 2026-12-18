import { cleanSeries, logReturns, meanStd, alignByDate, regressBeta } from './stats.js';
import { simulate, percentile } from './simulate.js';

export const MIN_HISTORY = 60;

export function estimate(stockBars, indexBars, window = 252) {
  const s = cleanSeries(stockBars);
  const i = cleanSeries(indexBars);
  const aligned = alignByDate(s, i);
  const stockCloses = s.slice(-(window + 1)).map((b) => b.close);
  if (stockCloses.length < MIN_HISTORY) {
    const err = new Error(`시세 이력이 ${MIN_HISTORY}거래일보다 짧습니다`);
    err.code = 'INSUFFICIENT_HISTORY';
    throw err;
  }
  const r = logReturns(stockCloses);
  const { mean: mu, std: sigma } = meanStd(r);
  const ys = logReturns(aligned.a.slice(-(window + 1)));
  const xs = logReturns(aligned.b.slice(-(window + 1)));
  const reg = ys.length >= MIN_HISTORY - 1 ? regressBeta(ys, xs) : { alpha: mu, beta: 0, residStd: sigma };
  return { mu, sigma, alpha: reg.alpha, beta: reg.beta, residStd: reg.residStd, n: r.length };
}

const pct = (v) => `${v >= 0 ? '+' : ''}${(v * 100).toFixed(1)}%`;

export function runScenario({ stockBars, indexBars, horizonDays, conditions = {}, paths = 5000, seed = 42, marketName = '지수' }) {
  const params = estimate(stockBars, indexBars);
  const clean = cleanSeries(stockBars);
  const last = clean.at(-1);
  const T = horizonDays;
  const m = conditions.indexChangePct;
  const conditional = typeof m === 'number' && Number.isFinite(m);

  let drift;
  let vol;
  const common = [
    `베타 ${params.beta.toFixed(2)}`,
    `과거 ${params.n}일 변동성 연 ${(params.sigma * Math.sqrt(252) * 100).toFixed(0)}%`,
  ];
  if (conditional) {
    drift = (params.beta * Math.log(1 + m) + params.alpha * T) / T;
    vol = params.residStd;
    common.unshift(`${marketName} ${pct(m)} 가정`, `종목 고유 추세 ${pct(Math.exp(params.alpha * T) - 1)} (과거 초과수익 연장)`);
  } else {
    drift = params.mu;
    vol = params.sigma;
    common.unshift(`${marketName} 가정 없음 (과거 추세 연장)`);
  }

  const { bands, terminal } = simulate({ s0: last.close, drift, vol, days: T, paths, seed });
  const sorted = Float64Array.from(terminal).sort();
  const q = (p) => percentile(sorted, p);

  const scenarios = [
    { key: 'bear', label: '약세', probability: 0.2, low: q(5), median: q(10), high: q(20), note: '하위 20% 경로' },
    { key: 'base', label: '기본', probability: 0.6, low: q(20), median: q(50), high: q(80), note: '중간 60% 경로' },
    { key: 'bull', label: '강세', probability: 0.2, low: q(80), median: q(90), high: q(95), note: '상위 20% 경로' },
  ].map(({ note, ...s }) => ({ ...s, assumptions: [note, ...common] }));

  return { lastClose: last.close, lastDate: last.date, params, bands, scenarios, conditional };
}

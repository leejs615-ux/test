import { Router } from 'express';
import { searchStocks, findStock } from '../data/index.js';
import { runScenario } from '../model/scenario.js';
import { backtest } from '../model/backtest.js';

export const HORIZONS = { '1M': 21, '3M': 63, '6M': 126 };
const MARKET_NAMES = { KOSPI: '코스피', KOSDAQ: '코스닥' };
const FETCH_DAYS = 600;

class HttpError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

export function apiRouter({ provider, providerName }) {
  const r = Router();

  async function load(code, days) {
    try {
      return await Promise.all([provider.history(code, days), provider.indexHistory(findStock(code, providerName).market, days)]);
    } catch {
      throw new HttpError(502, 'DATA_UNAVAILABLE');
    }
  }

  const wrap = (fn) => (req, res) =>
    fn(req, res).catch((e) => {
      if (e instanceof HttpError) return res.status(e.status).json({ error: e.code });
      if (e.code === 'INSUFFICIENT_HISTORY') return res.status(400).json({ error: e.code, message: e.message });
      console.error(e);
      res.status(500).json({ error: 'INTERNAL' });
    });

  r.get('/stocks/search', (req, res) => res.json({ results: searchStocks(req.query.q, 20, providerName) }));

  r.get(
    '/stocks/:code/history',
    wrap(async (req, res) => {
      const stock = findStock(req.params.code, providerName);
      if (!stock) throw new HttpError(404, 'UNKNOWN_CODE');
      const days = Math.min(Math.max(parseInt(req.query.days, 10) || 252, 1), 1000);
      let bars;
      try {
        bars = await provider.history(stock.code, days);
      } catch {
        throw new HttpError(502, 'DATA_UNAVAILABLE');
      }
      res.json({ ...stock, bars });
    }),
  );

  r.post(
    '/scenario',
    wrap(async (req, res) => {
      const { code, horizon, conditions = {} } = req.body ?? {};
      const stock = findStock(code, providerName);
      if (!stock) throw new HttpError(404, 'UNKNOWN_CODE');
      const horizonDays = HORIZONS[horizon];
      const m = conditions?.indexChangePct;
      const badCond = m !== undefined && m !== null && !(typeof m === 'number' && m >= -0.5 && m <= 0.5);
      if (!horizonDays || badCond) throw new HttpError(400, 'BAD_REQUEST');

      const [stockBars, indexBars] = await load(stock.code, FETCH_DAYS);
      const result = runScenario({
        stockBars,
        indexBars,
        horizonDays,
        conditions: { indexChangePct: m ?? undefined },
        marketName: MARKET_NAMES[stock.market],
      });
      const bt = backtest({ stockBars, indexBars, horizonDays, paths: 1000 });
      res.json({
        stock,
        horizon,
        horizonDays,
        dataSource: providerName,
        history: stockBars.slice(-252),
        ...result,
        backtest: bt,
        sensitivities: { fx: null, rate: null },
      });
    }),
  );

  return r;
}

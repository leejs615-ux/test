import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../server/createApp.js';

const app = createApp({ providerName: 'fixture' });

describe('API', () => {
  it('search', async () => {
    const r = await request(app).get('/api/stocks/search?q=에코');
    expect(r.status).toBe(200);
    expect(r.body.results.map((s) => s.code)).toEqual(expect.arrayContaining(['247540', '086520']));
  });

  it('history', async () => {
    const r = await request(app).get('/api/stocks/005930/history?days=100');
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ code: '005930', name: '삼성전자', market: 'KOSPI' });
    expect(r.body.bars).toHaveLength(100);
  });

  it('scenario ok', async () => {
    const r = await request(app).post('/api/scenario').send({ code: '005930', horizon: '3M', conditions: { indexChangePct: 0.05 } });
    expect(r.status).toBe(200);
    expect(r.body.scenarios).toHaveLength(3);
    expect(r.body.bands).toHaveLength(64);
    expect(typeof r.body.backtest.coverage90).toBe('number');
    expect(r.body.stock).toEqual({ code: '005930', name: '삼성전자', market: 'KOSPI' });
    expect(r.body.history.length).toBeLessThanOrEqual(252);
    expect(r.body.sensitivities).toEqual({ fx: null, rate: null });
    expect(r.body.dataSource).toBe('fixture');
    expect(r.body.scenarios[1].assumptions[1]).toContain('코스피 +5.0% 가정');
  });

  it('unknown code → 404', async () => {
    const r = await request(app).post('/api/scenario').send({ code: '000000', horizon: '1M' });
    expect(r.status).toBe(404);
    expect(r.body).toEqual({ error: 'UNKNOWN_CODE' });
    expect((await request(app).get('/api/stocks/000000/history')).status).toBe(404);
  });

  it('short history → 400 INSUFFICIENT_HISTORY', async () => {
    const r = await request(app).post('/api/scenario').send({ code: '999990', horizon: '1M' });
    expect(r.status).toBe(400);
    expect(r.body.error).toBe('INSUFFICIENT_HISTORY');
  });

  it('bad horizon / condition → 400', async () => {
    expect((await request(app).post('/api/scenario').send({ code: '005930', horizon: '2Y' })).body).toEqual({ error: 'BAD_REQUEST' });
    const r = await request(app).post('/api/scenario').send({ code: '005930', horizon: '1M', conditions: { indexChangePct: 0.9 } });
    expect(r.status).toBe(400);
  });

  it('provider failure → 502', async () => {
    const broken = createApp({ provider: { history: async () => { throw new Error('down'); }, indexHistory: async () => [] } });
    const r = await request(broken).post('/api/scenario').send({ code: '005930', horizon: '1M' });
    expect(r.status).toBe(502);
    expect(r.body).toEqual({ error: 'DATA_UNAVAILABLE' });
  });
});

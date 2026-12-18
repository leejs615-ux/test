import { describe, it, expect } from 'vitest';
import { parseNaverXml } from '../../server/data/naver.js';
import { getProvider, searchStocks, findStock } from '../../server/data/index.js';

describe('naver parser', () => {
  it('parses item rows', () => {
    const xml = `<?xml version="1.0" encoding="EUC-KR" ?><protocol><chartdata symbol="005930">
      <item data="20261215|71000|72000|70500|71500|1234567" />
      <item data="20261216|71500|73000|71000|72800|2345678" />
    </chartdata></protocol>`;
    expect(parseNaverXml(xml)).toEqual([
      { date: '2026-12-15', close: 71500 },
      { date: '2026-12-16', close: 72800 },
    ]);
  });
});

describe('stock list', () => {
  it('searches by name', () => {
    expect(searchStocks('삼성').map((s) => s.code)).toContain('005930');
  });
  it('searches by code prefix', () => {
    expect(searchStocks('0059').map((s) => s.code)).toContain('005930');
  });
  it('finds by code', () => {
    expect(findStock('005930')).toMatchObject({ name: '삼성전자', market: 'KOSPI' });
    expect(findStock('000000')).toBeUndefined();
  });
});

describe('fixture provider', () => {
  const p = getProvider('fixture');
  it('returns requested length in ascending order', async () => {
    const bars = await p.history('005930', 300);
    expect(bars).toHaveLength(300);
    for (let i = 1; i < bars.length; i++) expect(bars[i].date > bars[i - 1].date).toBe(true);
  });
  it('has market indexes', async () => {
    expect((await p.indexHistory('KOSDAQ', 100)).length).toBe(100);
  });
});

describe('fixture-only stocks', () => {
  it('are hidden outside fixture mode', () => {
    expect(searchStocks('테스트', 20, 'naver')).toEqual([]);
    expect(findStock('999990', 'naver')).toBeUndefined();
    expect(findStock('999990', 'fixture')).toBeDefined();
  });
});

describe('full KRX list', () => {
  it('is used outside fixture mode when present, never in fixture mode', async () => {
    const { writeFileSync, mkdtempSync } = await import('node:fs');
    const { join } = await import('node:path');
    const { tmpdir } = await import('node:os');
    const file = join(mkdtempSync(join(tmpdir(), 'krx-')), 'krx-stocks.json');
    writeFileSync(file, JSON.stringify([{ code: '123450', name: '가나다전자', market: 'KOSDAQ' }]));
    process.env.KRX_LIST_PATH = file;
    try {
      expect(searchStocks('가나다', 20, 'naver')).toEqual([{ code: '123450', name: '가나다전자', market: 'KOSDAQ' }]);
      expect(findStock('123450', 'naver')).toMatchObject({ market: 'KOSDAQ' });
      expect(searchStocks('가나다', 20, 'fixture')).toEqual([]);
    } finally {
      delete process.env.KRX_LIST_PATH;
    }
  });
});

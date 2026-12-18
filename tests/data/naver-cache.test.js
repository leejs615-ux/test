import { describe, it, expect, vi, afterEach } from 'vitest';
import { createNaverProvider } from '../../server/data/naver.js';

afterEach(() => vi.unstubAllGlobals());

describe('naver provider cache', () => {
  it('reuses responses within TTL', async () => {
    const fetchMock = vi.fn(async () => ({ ok: true, text: async () => '<item data="20261216|1|1|1|100|1" />' }));
    vi.stubGlobal('fetch', fetchMock);
    const p = createNaverProvider({ ttlMs: 60000 });
    await p.history('005930', 600);
    await p.history('005930', 600);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await p.history('005930', 600)).toEqual([{ date: '2026-12-16', close: 100 }]);
  });
});

// 네이버 금융 차트 데이터 (무인증). 지수 symbol: KOSPI, KOSDAQ
const BASE = 'https://fchart.stock.naver.com/sise.nhn';

export function parseNaverXml(xml) {
  const bars = [];
  for (const m of xml.matchAll(/<item\s+data="([^"]+)"/g)) {
    const [d, , , , close] = m[1].split('|');
    if (!/^\d{8}$/.test(d)) continue;
    bars.push({ date: `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`, close: Number(close) });
  }
  return bars;
}

async function fetchBars(symbol, days) {
  const url = `${BASE}?symbol=${encodeURIComponent(symbol)}&timeframe=day&count=${days}&requestType=0`;
  const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`naver ${res.status}`);
  return parseNaverXml(await res.text());
}

// 같은 심볼·기간 요청은 ttlMs 동안 재사용 (슬라이더·탭 조작 시 과도한 요청 방지)
export function createNaverProvider({ ttlMs = 10 * 60 * 1000 } = {}) {
  const cache = new Map();
  const cached = (symbol, days) => {
    const key = `${symbol}|${days}`;
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < ttlMs) return hit.promise;
    const promise = fetchBars(symbol, days).catch((e) => {
      cache.delete(key);
      throw e;
    });
    cache.set(key, { at: Date.now(), promise });
    return promise;
  };
  return { history: cached, indexHistory: cached };
}

export const naverProvider = createNaverProvider();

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

export const naverProvider = {
  history: (code, days) => fetchBars(code, days),
  indexHistory: (market, days) => fetchBars(market, days),
};

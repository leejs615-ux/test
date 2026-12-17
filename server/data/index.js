import { readFileSync } from 'node:fs';
import { fixtureProvider } from './fixture.js';
import { naverProvider } from './naver.js';

const providers = { fixture: fixtureProvider, naver: naverProvider };
const stocks = JSON.parse(readFileSync(new URL('./stocks.json', import.meta.url), 'utf8')).map(({ code, name, market }) => ({ code, name, market }));

export function getProvider(name = process.env.DATA_PROVIDER ?? 'fixture') {
  const p = providers[name];
  if (!p) throw new Error(`알 수 없는 DATA_PROVIDER: ${name}`);
  return p;
}

export function searchStocks(q, limit = 20) {
  const s = String(q ?? '').trim().toLowerCase();
  if (!s) return [];
  return stocks.filter((x) => x.code.startsWith(s) || x.name.toLowerCase().includes(s)).slice(0, limit);
}

export function findStock(code) {
  return stocks.find((x) => x.code === code);
}

import { readFileSync } from 'node:fs';
import { fixtureProvider } from './fixture.js';
import { naverProvider } from './naver.js';

const providers = { fixture: fixtureProvider, naver: naverProvider };
const allStocks = JSON.parse(readFileSync(new URL('./stocks.json', import.meta.url), 'utf8'));
const defaultMode = () => process.env.DATA_PROVIDER ?? 'fixture';

// fixtureOnly 종목(테스트용 가상 종목)은 fixture 모드에서만 노출
function listFor(mode) {
  return allStocks.filter((s) => mode === 'fixture' || !s.fixtureOnly).map(({ code, name, market }) => ({ code, name, market }));
}

export function getProvider(name = process.env.DATA_PROVIDER ?? 'fixture') {
  const p = providers[name];
  if (!p) throw new Error(`알 수 없는 DATA_PROVIDER: ${name}`);
  return p;
}

export function searchStocks(q, limit = 20, mode = defaultMode()) {
  const s = String(q ?? '').trim().toLowerCase();
  if (!s) return [];
  return listFor(mode).filter((x) => x.code.startsWith(s) || x.name.toLowerCase().includes(s)).slice(0, limit);
}

export function findStock(code, mode = defaultMode()) {
  return listFor(mode).find((x) => x.code === code);
}

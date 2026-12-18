import { readFileSync } from 'node:fs';
import { fixtureProvider } from './fixture.js';
import { naverProvider } from './naver.js';

const providers = { fixture: fixtureProvider, naver: naverProvider };
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const allStocks = JSON.parse(readFileSync(new URL('./stocks.json', import.meta.url), 'utf8'));
const defaultMode = () => process.env.DATA_PROVIDER ?? 'fixture';
const DEFAULT_KRX_PATH = fileURLToPath(new URL('./krx-stocks.json', import.meta.url));
const krxCache = new Map();

// scripts/update-stocks.js 가 만든 KRX 전체 목록 (없으면 null)
function krxList() {
  const path = process.env.KRX_LIST_PATH ?? DEFAULT_KRX_PATH;
  if (!krxCache.has(path)) krxCache.set(path, existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null);
  return krxCache.get(path);
}

// fixture 모드: 샘플 데이터가 있는 종목만. 그 외: KRX 전체 목록(없으면 샘플 목록에서 가상 종목 제외)
function listFor(mode) {
  if (mode !== 'fixture') {
    const full = krxList();
    if (full) return full;
  }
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

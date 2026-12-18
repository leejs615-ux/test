import { readFileSync, existsSync } from 'node:fs';

const dir = new URL('./fixtures/', import.meta.url);
const cache = new Map();

function load(name) {
  if (!cache.has(name)) {
    const file = new URL(`${name}.json`, dir);
    if (!existsSync(file)) throw new Error(`fixture 없음: ${name}`);
    cache.set(name, JSON.parse(readFileSync(file, 'utf8')));
  }
  return cache.get(name);
}

export const fixtureProvider = {
  history: async (code, days) => load(code).slice(-days),
  indexHistory: async (market, days) => load(market).slice(-days),
};

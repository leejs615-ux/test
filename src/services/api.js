const BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

async function call(path, init) {
  const res = await fetch(`${BASE}${path}`, init);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.error ?? `HTTP ${res.status}`);
    err.code = body.error;
    throw err;
  }
  return body;
}

export const searchStocks = (q) => call(`/stocks/search?q=${encodeURIComponent(q)}`).then((b) => b.results);

export const fetchScenario = ({ code, horizon, indexChangePct }) =>
  call('/scenario', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, horizon, conditions: indexChangePct === null ? {} : { indexChangePct } }),
  });

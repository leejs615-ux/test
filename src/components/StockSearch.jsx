import { useEffect, useState } from 'react';
import { searchStocks } from '../services/api.js';

export default function StockSearch({ onSelect }) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    const t = setTimeout(() => {
      searchStocks(q)
        .then((r) => {
          setResults(r);
          setOpen(true);
        })
        .catch(() => setResults([]));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  const pick = (s) => {
    onSelect(s);
    setQ('');
    setOpen(false);
  };

  return (
    <div className="search">
      <input
        type="search"
        value={q}
        placeholder="종목명 또는 코드 (예: 삼성전자, 005930)"
        aria-label="종목 검색"
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && results[0] && pick(results[0])}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onFocus={() => results.length && setOpen(true)}
      />
      {open && q.trim() && (
        <ul className="results" role="listbox">
          {results.length === 0 && <li className="empty">일치하는 종목이 없습니다</li>}
          {results.map((s) => (
            <li key={s.code} role="option" aria-selected="false" onMouseDown={() => pick(s)}>
              <strong>{s.name}</strong> <span>{s.code}</span> <em>{s.market === 'KOSPI' ? '코스피' : '코스닥'}</em>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

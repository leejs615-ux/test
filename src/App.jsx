import { useEffect, useState } from 'react';
import StockSearch from './components/StockSearch.jsx';
import HorizonTabs from './components/HorizonTabs.jsx';
import FanChart from './components/FanChart.jsx';
import ScenarioCards from './components/ScenarioCards.jsx';
import ConditionSliders from './components/ConditionSliders.jsx';
import BacktestBadge from './components/BacktestBadge.jsx';
import Disclaimer from './components/Disclaimer.jsx';
import { fetchScenario } from './services/api.js';
import { won } from './format.js';

const ERRORS = {
  INSUFFICIENT_HISTORY: '상장 기간이 짧아 시나리오를 만들 수 없습니다.',
  UNKNOWN_CODE: '찾을 수 없는 종목입니다.',
  DATA_UNAVAILABLE: '시세 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.',
  BAD_REQUEST: '조건 값이 올바르지 않습니다.',
};
const MARKET = { KOSPI: '코스피', KOSDAQ: '코스닥' };

export default function App() {
  const [stock, setStock] = useState({ code: '005930', name: '삼성전자', market: 'KOSPI' });
  const [horizon, setHorizon] = useState('3M');
  const [indexChangePct, setIndexChangePct] = useState(null);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    fetchScenario({ code: stock.code, horizon, indexChangePct })
      .then((d) => alive && setData(d))
      .catch((e) => {
        if (!alive) return;
        setData(null);
        setError(ERRORS[e.code] ?? '알 수 없는 오류가 발생했습니다.');
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [stock.code, horizon, indexChangePct]);

  const selectStock = (s) => {
    setStock(s);
    setIndexChangePct(null);
  };

  return (
    <div className="app">
      <header className="top">
        <h1>종목 미래 시나리오</h1>
        <StockSearch onSelect={selectStock} />
        <HorizonTabs value={horizon} onChange={setHorizon} />
      </header>

      <section className="title">
        <h2>
          {stock.name} <small>{stock.code} · {MARKET[stock.market]}</small>
        </h2>
        {data && (
          <p>
            기준 종가 {won(data.lastClose)} ({data.lastDate})
            {data.dataSource === 'fixture' && <span className="sample">샘플 데이터 (실제 시세 아님)</span>}
          </p>
        )}
        <p className="status" aria-live="polite">{loading ? '계산 중…' : ''}</p>
      </section>

      {error && <p className="error" role="alert">{error}</p>}

      {data && (
        <main className={loading ? 'stale' : ''}>
          <div className="grid">
            <div>
              <FanChart history={data.history} bands={data.bands} lastDate={data.lastDate} />
              <BacktestBadge backtest={data.backtest} />
            </div>
            <ConditionSliders
              marketName={MARKET[stock.market]}
              value={indexChangePct}
              onCommit={setIndexChangePct}
              sensitivities={data.sensitivities}
            />
          </div>
          <ScenarioCards scenarios={data.scenarios} lastClose={data.lastClose} />
        </main>
      )}

      <Disclaimer />
    </div>
  );
}

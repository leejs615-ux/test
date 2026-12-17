import { useEffect, useState } from 'react';
import { signedPct } from '../format.js';

// value: 지수 변화율(-0.3~0.3) 또는 null(가정 없음). 슬라이더를 놓을 때 onCommit.
export default function ConditionSliders({ marketName, value, onCommit, sensitivities }) {
  const [draft, setDraft] = useState(value ?? 0);
  useEffect(() => setDraft(value ?? 0), [value]);
  const enabled = value !== null;
  const commit = () => enabled && draft !== value && onCommit(draft);

  return (
    <section className="sliders" aria-label="시나리오 조건">
      <h2>조건 가정</h2>
      <div className="slider">
        <label>
          <input type="checkbox" checked={enabled} onChange={(e) => onCommit(e.target.checked ? draft : null)} /> 기간 내 {marketName} 변화 가정
        </label>
        <div className="row">
          <input
            type="range"
            min={-0.3}
            max={0.3}
            step={0.01}
            value={draft}
            disabled={!enabled}
            aria-label={`${marketName} 변화율`}
            onChange={(e) => setDraft(Number(e.target.value))}
            onPointerUp={commit}
            onKeyUp={commit}
          />
          <output>{enabled ? signedPct(draft, 0) : '가정 없음'}</output>
        </div>
      </div>
      {[
        ['fx', '원/달러 환율 변화'],
        ['rate', '기준금리 변화'],
      ].map(([k, label]) => (
        <div className="slider disabled" key={k}>
          <label>{label}</label>
          <div className="row">
            <input type="range" disabled={!sensitivities?.[k]} aria-label={label} defaultValue={0} min={-1} max={1} />
            <output>{sensitivities?.[k] ? '' : '데이터 부족으로 비활성'}</output>
          </div>
        </div>
      ))}
    </section>
  );
}

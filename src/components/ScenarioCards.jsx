import { won, signedPct } from '../format.js';

export default function ScenarioCards({ scenarios, lastClose }) {
  return (
    <section className="cards" aria-label="시나리오">
      {scenarios.map((s) => {
        const change = s.median / lastClose - 1;
        return (
          <article key={s.key} className={`card card-${s.key}`}>
            <header>
              <h3>{s.label}</h3>
              <span className="prob">{`확률 ${Math.round(s.probability * 100)}%`}</span>
            </header>
            <p className="median">
              {won(s.median)} <span className={change >= 0 ? 'up' : 'down'}>{signedPct(change)}</span>
            </p>
            <p className="range">{`${won(s.low)} ~ ${won(s.high)}`}</p>
            <ul>
              {s.assumptions.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </article>
        );
      })}
    </section>
  );
}

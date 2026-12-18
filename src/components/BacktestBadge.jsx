export default function BacktestBadge({ backtest }) {
  if (!backtest || backtest.coverage90 === null) return <p className="badge muted">과거 적중률: 표본 부족</p>;
  const c = Math.round(backtest.coverage90 * 100);
  return (
    <p className="badge" title="조건 가정 없이 같은 방법을 과거 시점에 적용했을 때, 실제 가격이 90% 예상 구간 안에 들어온 비율. 90%에 가까울수록 범위가 잘 맞았다는 뜻입니다.">
      과거 적중률(가정 없음 모델, 90% 구간): <strong>{c}%</strong> · 표본 {backtest.samples}회
    </p>
  );
}

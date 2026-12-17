const OPTIONS = [
  ['1M', '1개월'],
  ['3M', '3개월'],
  ['6M', '6개월'],
];

export default function HorizonTabs({ value, onChange }) {
  return (
    <div className="tabs" role="tablist" aria-label="예측 기간">
      {OPTIONS.map(([k, label]) => (
        <button key={k} role="tab" aria-selected={value === k} className={value === k ? 'active' : ''} onClick={() => onChange(k)}>
          {label}
        </button>
      ))}
    </div>
  );
}

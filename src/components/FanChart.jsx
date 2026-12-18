import { Chart as ChartJS, LineElement, PointElement, LinearScale, CategoryScale, Filler, Tooltip, Legend } from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(LineElement, PointElement, LinearScale, CategoryScale, Filler, Tooltip, Legend);

function futureDates(lastDate, n) {
  const out = [];
  const d = new Date(lastDate + 'T00:00:00Z');
  while (out.length < n) {
    d.setUTCDate(d.getUTCDate() + 1);
    const wd = d.getUTCDay();
    if (wd !== 0 && wd !== 6) out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

export default function FanChart({ history, bands, lastDate }) {
  const hist = history.slice(-126);
  const future = futureDates(lastDate, bands.length - 1);
  const labels = [...hist.map((b) => b.date), ...future];
  const pad = Array(hist.length - 1).fill(null);
  const band = (k) => [...pad, ...bands.map((b) => b[k])];
  const thin = { pointRadius: 0, borderWidth: 0 };

  const data = {
    labels,
    datasets: [
      { label: '종가', data: [...hist.map((b) => b.close), ...future.map(() => null)], borderColor: '#1f2937', borderWidth: 1.6, pointRadius: 0 },
      { label: '5%', data: band('p5'), ...thin, borderColor: 'transparent' },
      { label: '90% 구간', data: band('p95'), ...thin, fill: '-1', backgroundColor: 'rgba(99,102,241,0.14)' },
      { label: '25%', data: band('p25'), ...thin, borderColor: 'transparent' },
      { label: '50% 구간', data: band('p75'), ...thin, fill: '-1', backgroundColor: 'rgba(99,102,241,0.30)' },
      { label: '중앙값', data: band('p50'), borderColor: '#4338ca', borderDash: [5, 4], borderWidth: 1.6, pointRadius: 0 },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { labels: { filter: (i) => !['5%', '25%'].includes(i.text), boxWidth: 12 } },
      tooltip: {
        filter: (i) => i.raw !== null,
        callbacks: { label: (c) => `${c.dataset.label}: ${Math.round(c.raw).toLocaleString('ko-KR')}원` },
      },
    },
    scales: {
      x: { ticks: { maxTicksLimit: 8, maxRotation: 0 }, grid: { display: false } },
      y: { ticks: { callback: (v) => Number(v).toLocaleString('ko-KR') } },
    },
  };

  return (
    <div className="chart" role="img" aria-label="과거 종가와 미래 가격 분포 팬 차트">
      <Line data={data} options={options} />
    </div>
  );
}

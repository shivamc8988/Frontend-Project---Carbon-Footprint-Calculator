import { useMemo } from 'react'
import ChartBox from './ChartBox.jsx'
import { fmt, forecast, linearRegression } from '../utils/calc.js'

const label = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

// History, trend line and a simple linear-regression forecast (F16, FR-16, FR-25).
export default function History({ history }) {
  const totals = history.map((h) => h.total / 1000)
  const ahead = forecast(totals, 3)
  const { slope } = linearRegression(totals)

  const chart = useMemo(() => ({
    labels: [...history.map((h, k) => `#${k + 1} · ${label(h.date)}`), 'Next', 'Next + 1', 'Next + 2'],
    datasets: [
      { label: 'Saved results (t)', data: [...totals.map((t) => +t.toFixed(2)), null, null, null], borderColor: '#1f5c3f', backgroundColor: '#1f5c3f', tension: 0.25, pointRadius: 4 },
      { label: 'Forecast (t)', data: [...totals.map((t, k) => (k === totals.length - 1 ? +t.toFixed(2) : null)), ...ahead.map((v) => +v.toFixed(2))],
        borderColor: '#c9a227', backgroundColor: '#c9a227', borderDash: [6, 5], pointRadius: 3 },
    ],
  }), [history]) // eslint-disable-line react-hooks/exhaustive-deps

  if (history.length < 2) {
    return (
      <div className="cl-card">
        <h2>History</h2>
        <p className="mb-0">Each time you finish the questions, the result is saved here (the last 12 are kept). Come back after changing a habit
          and calculate again to see your trend and forecast. Saved so far: {history.length}.</p>
      </div>
    )
  }

  const change = totals[totals.length - 1] - totals[0]
  return (
    <div className="row g-3">
      <div className="col-lg-8">
        <ChartBox title="Your footprint over time" type="line" data={chart} height={300}
          options={{ spanGaps: false, scales: { y: { beginAtZero: true, title: { display: true, text: 'tonnes CO₂e / year' } } } }}
          table={{ head: ['Date', 't / year'], rows: [...history.map((h, k) => [`#${k + 1} · ${label(h.date)}`, (h.total / 1000).toFixed(2)]), ...ahead.map((v, k) => [`Forecast ${k + 1}`, v.toFixed(2)])] }}
          note="The forecast is a least-squares straight line through your saved results." />
      </div>
      <div className="col-lg-4">
        <div className="cl-card h-100">
          <h2>Trend</h2>
          <p className="mb-2">Since your first result you are <strong>{change <= 0 ? 'down' : 'up'} {fmt(Math.abs(change) * 1000)} kg</strong> a year.</p>
          <p className="small text-muted-cl">Trend: {slope <= 0 ? '−' : '+'}{fmt(Math.abs(slope) * 1000)} kg per saved result. If it continues, your next result would be about {ahead[0].toFixed(2)} t.</p>
          <div className="table-responsive">
            <table className="table table-sm small mb-0">
              <thead><tr><th>Result</th><th>Mode</th><th className="text-end">t / yr</th></tr></thead>
              <tbody>
                {history.map((h, k) => [h, k]).reverse().map(([h, k]) => (
                  <tr key={h.date}><td>#{k + 1} · {label(h.date)}</td><td>{h.mode}</td><td className="text-end num">{(h.total / 1000).toFixed(2)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

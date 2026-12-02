import { useMemo, useState } from 'react'
import ChartBox from './ChartBox.jsx'
import MathsModal from './MathsModal.jsx'
import { CATEGORIES, fmt, tonnes, hotspot, equivalents } from '../utils/calc.js'
import { drawReportCard, canvasToBlob } from '../utils/reportCard.js'
import { shareUrl } from '../utils/share.js'

const catColor = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.color]))
const catLabel = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]))

export default function Dashboard({ data, result, range, accuracy, mode, grade, tips, friend, onEdit, onReset, onMethodology, onPlan }) {
  const [picked, setPicked] = useState(null)
  const [maths, setMaths] = useState(null)
  const [status, setStatus] = useState('')
  const hotspotText = hotspot(result)
  const b = data.benchmarks

  const doughnut = useMemo(() => ({
    labels: result.byCategory.map((c) => c.label),
    datasets: [{ data: result.byCategory.map((c) => Math.round(c.kg)), backgroundColor: result.byCategory.map((c) => c.color), borderWidth: 2 }],
  }), [result])
  const top = useMemo(() => ({
    labels: result.top.map((l) => l.label),
    datasets: [{ label: 'kg CO₂e / year', data: result.top.map((l) => Math.round(l.kg)), backgroundColor: result.top.map((l) => catColor[l.category]), borderRadius: 4 }],
  }), [result])
  const compare = useMemo(() => {
    const you = result.total / 1000
    return {
      labels: ['You', b.india.label, b.world.label, b.target.label],
      datasets: [{ label: 'tonnes CO₂e / year', data: [you, b.india.value / 1000, b.world.value / 1000, b.target.value / 1000].map((v) => +v.toFixed(2)),
        backgroundColor: ['#1f5c3f', '#8a9a8f', '#8a9a8f', '#c9a227'], borderRadius: 4 }],
    }
  }, [result, b])

  const lines = (picked ? result.lines.filter((l) => l.category === picked) : result.lines).slice().sort((x, y) => y.kg - x.kg)

  function totalMaths() {
    setMaths({
      label: 'Total footprint',
      formula: `${result.byCategory.map((c) => `${c.label} ${fmt(c.kg)} kg`).join('\n+ ')}\n= ${fmt(result.total)} kg CO₂e per year\n\nPer month: ${fmt(result.total)} ÷ 12 = ${fmt(result.perMonth)} kg\nPer day: ${fmt(result.total)} ÷ 365 = ${fmt(result.perDay, 1)} kg\nRange: ±${Math.round(range.pct * 100)}% (${mode} mode, ${Math.round(accuracy * 100)}% of questions answered)`,
      factorIds: [],
      note: 'Open any activity in the table below to see its own formula and factor sources.',
    })
  }

  async function downloadCard() {
    try {
      const canvas = document.createElement('canvas')
      drawReportCard(canvas, { result, range, grade, hotspotText, tips, date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) })
      const blob = await canvasToBlob(canvas)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'carbonlens-report-card.png'
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      setStatus('Report card downloaded as carbonlens-report-card.png.')
    } catch (err) {
      setStatus(`Could not create the report card: ${err.message}`)
    }
  }

  async function copyLink() {
    const url = shareUrl(result, grade.grade)
    try {
      await navigator.clipboard.writeText(url)
      setStatus('Challenge link copied. Only your totals are in the link, nothing else.')
    } catch {
      setStatus(`Copy this link: ${url}`)
    }
  }

  return (
    <>
      <div className="row g-3">
        <div className="col-lg-7">
          <div className="cl-card h-100">
            <div className="d-flex gap-3 align-items-start justify-content-between">
              <div>
                <div className="small text-muted-cl">Your yearly footprint</div>
                <button type="button" className="link-btn headline-total num" onClick={totalMaths} title="Show the maths">
                  {tonnes(result.total)} t
                </button>
                <div className="text-muted-cl mt-1">CO₂e per year · <span className="text-nowrap">range {tonnes(range.low)} to {tonnes(range.high)} t</span></div>
                <div className="small text-muted-cl num">≈ {fmt(result.perMonth)} kg a month · {fmt(result.perDay, 1)} kg a day</div>
              </div>
              <div className="text-center">
                <div className={`grade grade-${grade.grade}`} aria-label={`Eco-grade ${grade.grade}`}>{grade.grade}</div>
                <div className="small text-muted-cl mt-1">Eco-grade</div>
              </div>
            </div>
            <p className="small mt-2 mb-3">{grade.text}</p>
            <p className="hotspot mb-2">{hotspotText}</p>
            <div className="small text-muted-cl">Accuracy: {Math.round(accuracy * 100)}% of questions answered ({mode === 'quick' ? 'Quick' : 'Detailed'} Mode). Tap the total for the maths.</div>
          </div>
        </div>
        <div className="col-lg-5">
          <div className="cl-card h-100 d-flex flex-column gap-2">
            <h2>Next steps</h2>
            {tips[0] && (
              <p className="mb-1">
                Your top-ranked action: <strong>{tips[0].title}</strong>, saving about{' '}
                <strong className="num">{fmt(tips[0].kg)} kg</strong> and ₹{fmt(Math.max(0, tips[0].rupees))} a year for {tips[0].effort.toLowerCase()} effort.
              </p>
            )}
            <button type="button" className="btn btn-cl" onClick={onPlan}>See my action plan</button>
            <div className="d-flex flex-wrap gap-2">
              <button type="button" className="btn btn-outline-cl btn-sm" onClick={downloadCard}>Download report card (PNG)</button>
              <button type="button" className="btn btn-outline-cl btn-sm" onClick={copyLink}>Copy challenge link</button>
              <button type="button" className="btn btn-outline-cl btn-sm" onClick={onEdit}>Edit answers</button>
              <button type="button" className="btn btn-outline-cl btn-sm" onClick={onReset}>Reset all data</button>
            </div>
            <p className="small mb-0" role="status" aria-live="polite">{status}</p>
          </div>
        </div>
      </div>

      {friend && (
        <div className="friend mt-3">
          <strong>Challenge result:</strong> your friend emits {(friend.total / 1000).toFixed(2)} t (grade {friend.grade}); you emit {tonnes(result.total)} t.{' '}
          {result.total < friend.total ? 'You are lower. Nice work!' : `You are ${fmt(result.total - friend.total)} kg higher. The action plan can close the gap.`}
        </div>
      )}

      <div className="row g-3 mt-1">
        <div className="col-lg-4">
          <ChartBox title="Where your carbon comes from" type="doughnut" data={doughnut}
            options={{ cutout: '58%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 12 } } } }}
            onPick={(k) => setPicked(CATEGORIES[k].id)}
            note="Tap a slice to list its activities below."
            table={{ head: ['Category', 'kg / year', 'Share'], rows: result.byCategory.map((c) => [c.label, fmt(c.kg), `${Math.round(c.share * 100)}%`]) }} />
        </div>
        <div className="col-lg-4">
          <ChartBox title="Top 5 activities" type="bar" data={top}
            options={{ indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { title: { display: true, text: 'kg CO₂e / year' } } } }}
            table={{ head: ['Activity', 'kg / year'], rows: result.top.map((l) => [l.label, fmt(l.kg)]) }} />
        </div>
        <div className="col-lg-4">
          <ChartBox title="You vs benchmarks" type="bar" data={compare}
            options={{ plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, title: { display: true, text: 'tonnes / person / year' } } } }}
            table={{ head: ['Who', 't / year'], rows: compare.labels.map((l, k) => [l, compare.datasets[0].data[k]]) }}
            note={`Benchmarks: ${b.india.source}, ${b.india.year}; target from ${b.target.source}.`} />
        </div>
      </div>

      <h2 className="h5 fw-bold mt-4">What your year looks like</h2>
      <div className="row g-3">
        {equivalents(result.total, data).map((e) => (
          <div className="col-6 col-lg-3" key={e.id}>
            <button type="button" className="cl-card equiv w-100" title={e.maths}
              onClick={() => setMaths({ label: `${fmt(e.value)} ${e.unit}`, formula: `${e.maths} = ${fmt(e.value, 1)} ${e.unit}`, factorIds: e.id === 'lpg' ? ['lpg_cylinder_kg', 'lpg'] : [] })}>
              <div className="value num">{fmt(e.value)}</div>
              <div className="fw-semibold">{e.unit}</div>
              <div className="small text-muted-cl">{e.text}</div>
            </button>
          </div>
        ))}
      </div>

      <div className="cl-card mt-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <h2 className="mb-0">{picked ? `${catLabel[picked]} activities` : 'All activities'}</h2>
          <div className="d-flex gap-2">
            {picked && <button type="button" className="btn btn-sm btn-outline-cl" onClick={() => setPicked(null)}>Show all</button>}
            <button type="button" className="btn btn-sm btn-outline-cl" onClick={onMethodology}>Methodology</button>
          </div>
        </div>
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0">
            <thead><tr><th scope="col">Activity</th><th scope="col">Category</th><th scope="col" className="text-end">kg CO₂e / yr</th><th scope="col" className="text-end">Share</th><th scope="col"><span className="visually-hidden">Maths</span></th></tr></thead>
            <tbody>
              {lines.map((l) => (
                <tr key={l.id}>
                  <td>{l.label}</td>
                  <td><span className="cat-dot" style={{ background: catColor[l.category] }} />{catLabel[l.category]}</td>
                  <td className="text-end num">{fmt(l.kg)}</td>
                  <td className="text-end num">{result.total ? Math.round((l.kg / result.total) * 100) : 0}%</td>
                  <td className="text-end"><button type="button" className="btn btn-sm btn-outline-cl" onClick={() => setMaths(l)}>Show the maths</button></td>
                </tr>
              ))}
              {lines.length === 0 && <tr><td colSpan={5} className="text-muted-cl">No emissions in this category from your answers.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      <MathsModal item={maths} factors={data.factors} onClose={() => setMaths(null)} />
    </>
  )
}

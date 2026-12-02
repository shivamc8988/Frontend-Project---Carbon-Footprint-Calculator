import { useContext, useEffect, useRef, useState } from 'react'
import Chart from 'chart.js/auto'
import { ThemeContext } from '../ThemeContext.js'

// Wraps a Chart.js chart. The chart is created once and then updated in place, so sliders in the
// What-If Lab redraw within a frame. Every chart has a "View as table" alternative (FR-17).
export default function ChartBox({ title, type, data, options = {}, table, height = 260, onPick, note }) {
  const canvasRef = useRef(null)
  const chartRef = useRef(null)
  const [asTable, setAsTable] = useState(false)
  const theme = useContext(ThemeContext)
  const pickRef = useRef(onPick)
  pickRef.current = onPick

  useEffect(() => {
    if (asTable) return undefined
    const text = theme === 'dark' ? '#c9d6cd' : '#3b4a40'
    const grid = theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'
    Chart.defaults.color = text
    Chart.defaults.borderColor = grid
    Chart.defaults.font.family = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
    const chart = new Chart(canvasRef.current, {
      type,
      data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 500 },
        onClick: (_, elements) => {
          if (elements.length && pickRef.current) pickRef.current(elements[0].index)
        },
        ...options,
      },
    })
    chartRef.current = chart
    return () => chart.destroy()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, asTable, theme])

  // New data: update the existing chart without re-creating it (options are fixed per chart).
  useEffect(() => {
    const chart = chartRef.current
    if (!chart || asTable) return
    chart.data = data
    chart.update()
  }, [data, asTable])

  return (
    <div className="cl-card h-100">
      <div className="d-flex justify-content-between align-items-start gap-2">
        <h3>{title}</h3>
        <button type="button" className="btn btn-sm btn-outline-cl flex-none" onClick={() => setAsTable(!asTable)} aria-pressed={asTable}>
          {asTable ? 'View as chart' : 'View as table'}
        </button>
      </div>
      {asTable ? (
        <div className="table-responsive">
          <table className="table table-sm mb-0">
            <caption className="visually-hidden">{title}</caption>
            <thead><tr>{table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>{table.rows.map((r, k) => <tr key={k}>{r.map((c, j) => <td key={j} className={j ? 'num' : ''}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      ) : (
        <div className="chart-wrap" style={{ height }}>
          <canvas ref={canvasRef} role="img" aria-label={`${title}. Use "View as table" for the values.`} />
        </div>
      )}
      {note && <p className="small text-muted-cl mt-2 mb-0">{note}</p>}
    </div>
  )
}

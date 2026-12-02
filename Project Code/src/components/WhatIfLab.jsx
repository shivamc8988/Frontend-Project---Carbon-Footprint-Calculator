import { useMemo, useState } from 'react'
import ChartBox from './ChartBox.jsx'
import { CATEGORIES, calculate, fmt, num, tonnes } from '../utils/calc.js'

// What-If Lab (F9, FR-23) with the Rupee Meter (F10). Each control changes a copy of the inputs,
// and the same calculation engine runs again, so "before" and "after" are always comparable.
export default function WhatIfLab({ data, inputs, result }) {
  const [changes, setChanges] = useState({})
  const set = (key, value) => setChanges((c) => ({ ...c, [key]: value }))

  const after = useMemo(() => calculate({ ...inputs, ...changes }, data), [inputs, changes, data])
  const savedKg = result.total - after.total
  const savedRs = result.cost - after.cost

  const chart = useMemo(() => ({
    labels: ['Now', 'With changes'],
    datasets: CATEGORIES.map((c, k) => ({
      label: c.label,
      data: [Math.round(result.byCategory[k].kg), Math.round(after.byCategory[k].kg)],
      backgroundColor: c.color,
    })),
  }), [result, after])

  const days = Math.min(7, num(inputs.daysPerWeek))
  const flights = num(inputs.shortFlights) + num(inputs.mediumFlights)
  const meat = num(inputs.chicken) + num(inputs.fish) + num(inputs.redMeat)
  const setpoint = num(inputs.acSetpoint) || 24
  const controls = []

  if (['car', 'two_wheeler', 'cab', 'auto', 'bus', 'ebike', 'local_train'].includes(inputs.commuteMode) && days > 0 && num(inputs.kmPerDay) > 0) {
    controls.push(['shiftDays', `Move commute days to the metro: ${changes.shiftDays ?? 0} of ${days}`, 0, days, 1, changes.shiftDays ?? 0])
  }
  if (inputs.commuteMode === 'car' || inputs.commuteMode === 'two_wheeler') {
    const base = Math.max(1, Math.round(num(inputs.sharing)) || 1)
    controls.push(['sharing', `People sharing the ride: ${changes.sharing ?? base}`, 1, 4, 1, changes.sharing ?? base])
  }
  if (num(inputs.acHours) > 0 && num(inputs.acMonths) > 0) {
    const raise = changes.acRaise ?? 0
    controls.push(['acRaise', `AC setting: ${setpoint} °C → ${setpoint + raise} °C`, 0, Math.max(0, 28 - setpoint), 1, raise])
  }
  if (meat > 0) controls.push(['meatFreeDays', `Meat-free days a week: ${changes.meatFreeDays ?? 0}`, 0, 7, 1, changes.meatFreeDays ?? 0])
  if (flights > 0) controls.push(['flightsToTrain', `Return flights replaced by train: ${changes.flightsToTrain ?? 0}`, 0, flights, 1, changes.flightsToTrain ?? 0])
  if (num(inputs.kwhPerMonth) > 0 || inputs.elecMethod === 'appliances') {
    const base = num(inputs.solarShare)
    controls.push(['solarShare', `Electricity from rooftop solar: ${changes.solarShare ?? base}%`, 0, 100, 10, changes.solarShare ?? base])
  }
  if (num(inputs.streamingHours) > 0) {
    const cut = changes.streamingCut ?? 0
    controls.push(['streamingCut', `Streaming at lower quality: ${Math.round(cut * 100)}% less data`, 0, 0.8, 0.1, cut])
  }

  return (
    <div className="row g-3">
      <div className="col-lg-5">
        <div className="cl-card">
          <h2>Try a change</h2>
          <p className="small text-muted-cl">Move the sliders and watch the chart update. Nothing here changes your saved answers.</p>
          {controls.map(([key, label, min, max, step, value]) => (
            <div key={key} className="mb-3">
              <label htmlFor={`wi-${key}`} className="form-label small fw-semibold mb-1">{label}</label>
              <input id={`wi-${key}`} type="range" className="form-range" min={min} max={max} step={step} value={value}
                onChange={(e) => set(key, Number(e.target.value))} />
            </div>
          ))}
          {!inputs.compost && num(inputs.wasteKgPerWeek) > 0 && (
            <div className="form-check form-switch mb-3">
              <input id="wi-compost" className="form-check-input" type="checkbox" role="switch" checked={!!changes.compost}
                onChange={(e) => setChanges((c) => ({ ...c, compost: e.target.checked, segregate: e.target.checked || inputs.segregate }))} />
              <label htmlFor="wi-compost" className="form-check-label small fw-semibold">Segregate and compost kitchen waste</label>
            </div>
          )}
          <button type="button" className="btn btn-sm btn-outline-cl" onClick={() => setChanges({})}>Reset changes</button>
        </div>
      </div>
      <div className="col-lg-7 d-flex flex-column gap-3">
        <div className="cl-card">
          <div className="row g-3" aria-live="polite">
            <div className="col-6">
              <div className="small text-muted-cl">You would save</div>
              <div className="saving-big num">{fmt(Math.max(0, savedKg))} kg</div>
              <div className="small text-muted-cl num">{tonnes(result.total)} t → {tonnes(after.total)} t a year</div>
            </div>
            <div className="col-6">
              <div className="small text-muted-cl">Rupee Meter</div>
              <div className="saving-big num">{savedRs >= 0 ? '₹' : '−₹'}{fmt(Math.abs(savedRs))}</div>
              <div className="small text-muted-cl">{savedRs >= 0 ? 'saved a year on running costs' : 'extra running cost a year'}</div>
            </div>
          </div>
        </div>
        <ChartBox title="Before and after, by category" type="bar" data={chart} height={240}
          options={{ indexAxis: 'y', animation: { duration: 200 }, plugins: { legend: { position: 'bottom', labels: { boxWidth: 12 } } },
            scales: { x: { stacked: true, title: { display: true, text: 'kg CO₂e / year' } }, y: { stacked: true } } }}
          table={{ head: ['Category', 'Now (kg)', 'With changes (kg)'], rows: CATEGORIES.map((c, k) => [c.label, fmt(result.byCategory[k].kg), fmt(after.byCategory[k].kg)]) }} />
      </div>
    </div>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { CATEGORIES, fmt } from '../utils/calc.js'
import { quadrants, planSaving } from '../utils/tips.js'
import { load, save } from '../utils/storage.js'

const catColor = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.color]))
const catLabel = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]))
const MAX_PICK = 3

const rupeeText = (rs) => (rs >= 1 ? `₹${fmt(rs)} saved` : rs <= -1 ? `costs ₹${fmt(-rs)} more` : 'no running cost change')

// Ranked tips (FR-20, FR-21), Impact x Effort view (FR-22) and "Pick my plan" with a 30-day challenge (FR-24).
export default function ActionPlan({ data, inputs, tips }) {
  const [challenge, setChallenge] = useState(() => load('challenge', { ids: [], days: Array(30).fill(false) }))
  const picked = tips.filter((t) => challenge.ids.includes(t.id))
  const combined = useMemo(() => planSaving(inputs, data, picked), [inputs, data, picked])
  const q = quadrants(tips)

  useEffect(() => {
    save('challenge', challenge)
  }, [challenge])

  function toggle(id) {
    setChallenge((c) => {
      if (c.ids.includes(id)) return { ...c, ids: c.ids.filter((x) => x !== id) }
      if (c.ids.length >= MAX_PICK) return c
      return { ...c, ids: [...c.ids, id] }
    })
  }

  function tickDay(k) {
    setChallenge((c) => ({ ...c, days: c.days.map((d, j) => (j === k ? !d : d)) }))
  }

  const doneDays = challenge.days.filter(Boolean).length
  let streak = 0
  for (const d of challenge.days) {
    if (d) streak += 1
    else if (streak) break
  }

  if (!tips.length) {
    return <div className="cl-card"><p className="mb-0">Your answers leave no rule-based tips to suggest. Your footprint is already low in every area we model.</p></div>
  }

  const quad = (key, title, cls = '') => (
    <div className={cls}>
      <h4>{title}</h4>
      {q[key].length ? <ul>{q[key].map((t) => <li key={t.id}>{t.title}</li>)}</ul> : <p className="small text-muted-cl mb-0">None</p>}
    </div>
  )

  return (
    <div className="row g-3">
      <div className="col-lg-7">
        <h2 className="h5 fw-bold">Your ranked actions</h2>
        <p className="small text-muted-cl">Ranked by kg saved divided by effort. Pick up to {MAX_PICK} for your 30-day challenge.</p>
        <ol className="list-unstyled d-flex flex-column gap-2 mb-0">
          {tips.map((t, k) => {
            const on = challenge.ids.includes(t.id)
            return (
              <li key={t.id} className={`tip ${on ? 'picked' : ''}`}>
                <div className="d-flex justify-content-between gap-3">
                  <div>
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                      <span className="fw-bold">{k + 1}. {t.title}</span>
                      {t.badge && <span className="tip-badge">{t.badge}</span>}
                    </div>
                    <div className="small text-muted-cl mb-1">{t.how}</div>
                    <div className="small d-flex flex-wrap gap-2 align-items-center">
                      <span><span className="cat-dot" style={{ background: catColor[t.category] }} />{catLabel[t.category]}</span>
                      <span className="effort">Effort: {t.effort}</span>
                      {t.oneTime && <span className="effort">one-time cost</span>}
                    </div>
                  </div>
                  <div className="text-end flex-none text-nowrap" style={{ minWidth: '8rem' }}>
                    <div className="fw-bold num">−{fmt(t.kg)} kg</div>
                    <div className="small num">{rupeeText(t.rupees)}</div>
                    <div className="form-check mt-2 d-flex justify-content-end gap-2">
                      <input className="form-check-input" type="checkbox" id={`pick-${t.id}`} checked={on} onChange={() => toggle(t.id)}
                        disabled={!on && challenge.ids.length >= MAX_PICK} />
                      <label className="form-check-label small" htmlFor={`pick-${t.id}`}>Pick</label>
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
      <div className="col-lg-5 d-flex flex-column gap-3">
        <div className="cl-card">
          <h2>Impact × Effort</h2>
          <div className="quad" aria-label="Impact and effort matrix">
            {quad('doFirst', 'High impact · low effort: do first', 'q-first')}
            {quad('plan', 'High impact · more effort: plan for it')}
            {quad('quick', 'Lower impact · low effort: quick wins')}
            {quad('later', 'Lower impact · more effort: later')}
          </div>
        </div>
        <div className="cl-card">
          <h2>My 30-day challenge</h2>
          {picked.length === 0 ? (
            <p className="small text-muted-cl mb-0">Pick up to three actions on the left to start.</p>
          ) : (
            <>
              <ul className="small ps-3">{picked.map((t) => <li key={t.id}>{t.title}</li>)}</ul>
              <div className="d-flex gap-4 mb-3">
                <div><div className="saving-big num">−{fmt(combined.kg)}</div><div className="small text-muted-cl">kg CO₂e a year, together</div></div>
                <div><div className="saving-big num">₹{fmt(Math.max(0, combined.rupees))}</div><div className="small text-muted-cl">saved a year</div></div>
              </div>
              <p className="small mb-2">Tick each day you kept to your plan. {doneDays} of 30 days done · current streak {streak}.</p>
              <div className="day-grid">
                {challenge.days.map((d, k) => (
                  <button key={k} type="button" className={d ? 'done' : ''} aria-pressed={d} aria-label={`Day ${k + 1}`} onClick={() => tickDay(k)}>{k + 1}</button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { PERSONAS } from '../utils/questions.js'
import { validateHousehold } from '../utils/validate.js'

const MODES = [
  ['quick', 'Quick Mode', 'About 9 questions, around 60 seconds. Accuracy about ±25 to 30%.'],
  ['detailed', 'Detailed Mode', 'About 45 questions, 4 to 5 minutes. Accuracy about ±10 to 15%.'],
]

export default function Setup({ mode, setMode, persona, onPersona, household, onHousehold, onNext }) {
  const [raw, setRaw] = useState(String(household ?? 1))
  const check = validateHousehold(raw)

  // Choosing a profile can change the household size; show it unless the user is typing.
  useEffect(() => {
    if (document.activeElement?.id !== 'household') setRaw(String(household ?? 1))
  }, [household])

  function changeHousehold(text) {
    setRaw(text)
    const v = validateHousehold(text)
    if (v.ok) onHousehold(v.value)
  }

  return (
    <div className="container py-4" style={{ maxWidth: 880 }}>
      <h1 className="h3 fw-bold">Set up your calculation</h1>
      <p className="text-muted-cl">Pick a mode and the profile closest to you. You can change any answer later.</p>

      <h2 className="h6 fw-bold mt-4">1. Mode</h2>
      <div className="row g-3" role="radiogroup" aria-label="Mode">
        {MODES.map(([id, title, text]) => (
          <div className="col-md-6" key={id}>
            <button type="button" role="radio" aria-checked={mode === id} className={`choice ${mode === id ? 'selected' : ''}`} onClick={() => setMode(id)}>
              <div className="fw-bold">{title}</div>
              <div className="small text-muted-cl">{text}</div>
            </button>
          </div>
        ))}
      </div>

      <h2 className="h6 fw-bold mt-4">2. Profile (fills in sensible defaults)</h2>
      <div className="d-flex flex-wrap gap-2" role="radiogroup" aria-label="Profile">
        {Object.entries(PERSONAS).map(([id, p]) => (
          <button key={id} type="button" role="radio" aria-checked={persona === id} className={`chip ${persona === id ? 'selected' : ''}`} onClick={() => onPersona(id)}>
            {p.label}
          </button>
        ))}
      </div>
      <p className="small text-muted-cl mt-2">{PERSONAS[persona].blurb}</p>

      <h2 className="h6 fw-bold mt-4"><label htmlFor="household">3. People in your household</label></h2>
      <div style={{ maxWidth: 220 }}>
        <input id="household" className={`form-control ${!check.ok ? 'is-invalid' : ''}`} inputMode="numeric" value={raw}
          onChange={(e) => changeHousehold(e.target.value)} aria-describedby="household-help" aria-invalid={!check.ok} />
        {!check.ok && <div className="invalid-feedback">{check.error}</div>}
      </div>
      <p id="household-help" className="small text-muted-cl mt-1">Shared electricity, LPG and gas are divided by this number.</p>

      <button type="button" className="btn btn-cl btn-lg mt-3 px-4" onClick={onNext} disabled={!check.ok}>Start the questions</button>
    </div>
  )
}

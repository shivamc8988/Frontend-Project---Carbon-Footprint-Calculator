import { useEffect, useRef, useState } from 'react'
import { validateNumber } from '../utils/validate.js'

// One wizard question. Number fields keep the raw text locally so the user can type freely;
// only valid numbers are passed up (FR-5). An empty field falls back to the default ("assumed", FR-9).
export default function Field({ q, value, answered, onChange, onReset }) {
  const [raw, setRaw] = useState(value ?? '')
  const [error, setError] = useState('')
  const inputRef = useRef(null)
  const id = `q-${q.id}`

  // When a persona or diet preset changes the value from outside, show the new value.
  // While the user is typing in this field, their text is left alone.
  useEffect(() => {
    if (document.activeElement !== inputRef.current) {
      setRaw(value ?? '')
      setError('')
    }
  }, [value])

  function changeNumber(text) {
    setRaw(text)
    const check = validateNumber(text, { min: q.min ?? 0, max: q.max, integer: q.integer, unit: q.unit })
    if (check.ok) {
      setError('')
      onChange(q.id, check.value)
    } else if (check.empty) {
      setError('')
      onReset(q.id)
    } else setError(check.error)
  }

  const label = (
    <label htmlFor={id} className="form-label fw-semibold mb-1">
      {q.label}
      {!answered && <span className="assumed" title="Not answered yet: a typical value is used">assumed</span>}
    </label>
  )
  const help = q.help && <div id={`${id}-help`} className="form-text text-muted-cl">{q.help}</div>

  if (q.type === 'toggle') {
    return (
      <div className="field-row form-check form-switch ps-0 d-flex align-items-center gap-3">
        <input id={id} className="form-check-input ms-0" type="checkbox" role="switch" checked={!!value} onChange={(e) => onChange(q.id, e.target.checked)} />
        {label}
      </div>
    )
  }

  if (q.type === 'select') {
    return (
      <div className="field-row">
        {label}
        <select id={id} className="form-select" value={value} onChange={(e) => onChange(q.id, e.target.value)} aria-describedby={q.help ? `${id}-help` : undefined}>
          {q.options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
        </select>
        {help}
      </div>
    )
  }

  return (
    <div className="field-row">
      {label}
      <div className="input-group">
        <input ref={inputRef} id={id} className={`form-control num ${error ? 'is-invalid' : ''}`} inputMode="decimal" value={raw} placeholder={q.placeholder}
          onChange={(e) => changeNumber(e.target.value)} onBlur={() => raw === '' && setRaw(value ?? '')} aria-invalid={!!error}
          aria-describedby={[error && `${id}-err`, q.help && `${id}-help`].filter(Boolean).join(' ') || undefined} />
        <span className="input-group-text small">{q.unit}</span>
        {error && <div id={`${id}-err`} className="invalid-feedback">{error}</div>}
      </div>
      {help}
    </div>
  )
}

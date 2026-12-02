import { useEffect, useRef } from 'react'
import Field from './Field.jsx'
import { STEPS, visibleQuestions } from '../utils/questions.js'
import { fmt, tonnes } from '../utils/calc.js'

// Step-by-step input wizard with the Live Counter at the top (PRD 8.2, FR-6).
export default function Wizard({ mode, inputs, touched, step, setStep, onChange, onReset, result, range, accuracy, onBack, onFinish }) {
  const current = STEPS[step]
  const questions = visibleQuestions(inputs, mode, current.id)
  const headingRef = useRef(null)
  const last = step === STEPS.length - 1

  // Move keyboard focus to the new step's heading so screen-reader and keyboard users follow along.
  useEffect(() => {
    headingRef.current?.focus()
  }, [step])

  function next() {
    if (last) onFinish()
    else setStep(step + 1)
    window.scrollTo(0, 0)
  }

  return (
    <>
      <div className="live-bar">
        <div className="container py-2" style={{ maxWidth: 880 }}>
          <div className="d-flex flex-wrap align-items-end justify-content-between gap-2">
            <div aria-live="polite">
              <div className="small text-muted-cl">Live total</div>
              <div className="live-total num">{fmt(result.total)} <span className="fs-6 fw-semibold">kg CO₂e / year</span></div>
            </div>
            <div style={{ minWidth: 200 }}>
              <div className="d-flex justify-content-between small"><span>Accuracy</span><span className="num">±{Math.round(range.pct * 100)}%</span></div>
              <div className="accuracy-track" role="meter" aria-label="Accuracy meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(accuracy * 100)}>
                <div className="accuracy-fill" style={{ width: `${Math.round(accuracy * 100)}%` }} />
              </div>
              <div className="small text-muted-cl">{Math.round(accuracy * 100)}% answered · range {tonnes(range.low)} to {tonnes(range.high)} t</div>
            </div>
          </div>
          <div className="step-dots mt-2" aria-hidden="true">
            {STEPS.map((s, k) => <span key={s.id} className={k <= step ? 'done' : ''} />)}
          </div>
        </div>
      </div>

      <div className="container py-4" style={{ maxWidth: 880 }}>
        <p className="small text-muted-cl mb-1">Step {step + 1} of {STEPS.length} · {mode === 'quick' ? 'Quick Mode' : 'Detailed Mode'}</p>
        <h1 className="h3 fw-bold" tabIndex={-1} ref={headingRef}>{current.title}</h1>
        <p className="text-muted-cl">{current.hint} Any question can be skipped.</p>
        <div className="cl-card">
          {questions.length === 0 && <p className="mb-0 text-muted-cl">Nothing to ask here for your answers. Continue to the next step.</p>}
          {questions.map((q) => (
            <Field key={q.id} q={q} value={inputs[q.id]} answered={touched.includes(q.id)} onChange={onChange} onReset={onReset} />
          ))}
        </div>
        <div className="d-flex justify-content-between mt-3">
          <button type="button" className="btn btn-outline-cl" onClick={() => (step === 0 ? onBack() : setStep(step - 1))}>Back</button>
          <div className="d-flex gap-2">
            {!last && <button type="button" className="btn btn-outline-cl" onClick={() => setStep(step + 1)}>Skip step</button>}
            <button type="button" className="btn btn-cl px-4" onClick={next}>{last ? 'See my results' : 'Next'}</button>
          </div>
        </div>
      </div>
    </>
  )
}

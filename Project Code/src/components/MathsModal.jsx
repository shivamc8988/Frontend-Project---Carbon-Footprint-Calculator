import { useEffect, useRef } from 'react'

// "Show the maths" (F13): the formula behind a number plus each factor's value, source and year.
export default function MathsModal({ item, factors, onClose }) {
  const closeRef = useRef(null)

  useEffect(() => {
    if (!item) return undefined
    closeRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [item, onClose])

  if (!item) return null
  return (
    <div className="cl-modal-backdrop" onClick={onClose}>
      <div className="cl-modal" role="dialog" aria-modal="true" aria-labelledby="maths-title" onClick={(e) => e.stopPropagation()}>
        <div className="d-flex justify-content-between align-items-start gap-3">
          <h2 id="maths-title" className="h5 fw-bold mb-3">How "{item.label}" is calculated</h2>
          <button ref={closeRef} type="button" className="btn-close" aria-label="Close" onClick={onClose} />
        </div>
        <div className="formula">{item.formula}</div>
        {item.factorIds?.length > 0 && (
          <div className="table-responsive mt-3">
            <table className="table table-sm small mb-0">
              <thead><tr><th>Factor</th><th>Value</th><th>Source</th><th>Year</th><th>Confidence</th></tr></thead>
              <tbody>
                {item.factorIds.map((id) => {
                  const f = factors[id]
                  return (
                    <tr key={id}>
                      <td>{f.label}</td>
                      <td className="num">{f.value} {f.unit}</td>
                      <td>{f.source}</td>
                      <td className="num">{f.year}</td>
                      <td>{f.confidence}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        {item.note && <p className="small text-muted-cl mt-3 mb-0">{item.note}</p>}
      </div>
    </div>
  )
}

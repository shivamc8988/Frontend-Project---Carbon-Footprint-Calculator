export default function Calculating({ text }) {
  return (
    <div className="container py-5 d-flex flex-column align-items-center gap-3" role="status" aria-live="polite">
      <div className="calc-ring" aria-hidden="true" />
      <p className="fw-semibold mb-0">{text}</p>
    </div>
  )
}

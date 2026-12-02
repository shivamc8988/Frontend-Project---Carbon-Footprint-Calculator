import { CATEGORIES } from '../utils/calc.js'

// The real result of the Student profile with its default answers.
const SAMPLE = [7, 4, 27, 47, 11, 5]
const BENEFITS = [
  ['Built for Indian life', 'LPG cylinders, two-wheelers, metro, autos, AC summers and Indian diets, with the Indian grid factor.'],
  ['From number to plan', 'Every result ends with ranked actions, a What-If Lab and a 30-day challenge.'],
  ['Nothing hidden', 'Tap any number to see its formula, emission factor, source and year.'],
]

export default function Landing({ onStart, friend, hasResult, onResults }) {
  return (
    <div className="container">
      {friend && (
        <div className="friend mt-4" role="note">
          <strong>A friend challenged you.</strong> Their footprint is {(friend.total / 1000).toFixed(2)} t CO₂e a year (grade {friend.grade}).
          Calculate yours to see who is lower.
        </div>
      )}
      <section className="hero row g-4 align-items-center">
        <div className="col-lg-7">
          <p className="small fw-semibold text-muted-cl mb-2">India-first carbon footprint calculator</p>
          <h1>Know your carbon number. Then get a plan to cut it.</h1>
          <p className="lead mt-3">
            Answer a few questions about how you travel, power your home, eat and shop. See your yearly CO₂e, where it comes from,
            and a ranked list of changes with the kilograms and the rupees you save.
          </p>
          <div className="d-flex flex-wrap gap-2 mt-4">
            <button type="button" className="btn btn-cl btn-lg px-4" onClick={onStart}>Start: about 60 seconds</button>
            {hasResult && <button type="button" className="btn btn-outline-cl btn-lg" onClick={onResults}>See my last result</button>}
          </div>
          <p className="privacy-note mt-4 mb-0 small">
            Private by design: no login, no server and no tracking. Your answers never leave this device.
          </p>
        </div>
        <div className="col-lg-5">
          <div className="hero-sample" aria-label="Example result">
            <div className="small text-muted-cl">Example: a hostel student</div>
            <div className="big num">1.91 t</div>
            <div className="small text-muted-cl mb-3">CO₂e per year · grade B</div>
            {CATEGORIES.map((c, k) => (
              <div key={c.id} className="d-flex align-items-center gap-2 mb-2 small">
                <span style={{ width: '9.5rem' }}>{c.label}</span>
                <div className="flex-grow-1"><div className="mini-bar" style={{ width: `${SAMPLE[k] * 2}%`, background: c.color }} /></div>
                <span className="num text-end" style={{ width: '2.5rem' }}>{SAMPLE[k]}%</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="row g-3 pb-4">
        {BENEFITS.map(([title, text], k) => (
          <div className="col-md-4" key={title}>
            <div className="benefit">
              <span className="benefit-num">{k + 1}</span>
              <div>
                <h2 className="h6 fw-bold mb-1">{title}</h2>
                <p className="small text-muted-cl mb-0">{text}</p>
              </div>
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}

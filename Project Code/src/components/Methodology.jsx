const FORMULAS = [
  ['Own vehicle', '(km per year ÷ mileage) × fuel factor ÷ people sharing'],
  ['Public transport, train, flight', 'km per year × factor per passenger-km (flights: return trips × 2 × average distance)'],
  ['Electricity', '(units per year ÷ household members) × (1 − solar share) × grid factor'],
  ['Appliance estimate', 'power (kW) × hours per day × days used × grid factor'],
  ['LPG', 'cylinders per year × 14.2 kg × LPG factor ÷ household members'],
  ['Food', 'weekly servings × 52 × factor per serving (14 main meals a week; meat servings replace plant meals)'],
  ['Shopping', 'items per year × factor per item × (1 − second-hand share × reuse discount)'],
  ['Waste', 'kg per week × 52 × waste factor (mixed, segregated or composted)'],
  ['Range', 'Quick Mode ±30% falling to ±25%, Detailed Mode ±15% falling to ±10% as more questions are answered'],
]

// Methodology page: formulas, every factor with its source and year, and the limits (PRD 9).
export default function Methodology({ data }) {
  return (
    <div className="container py-4" style={{ maxWidth: 1000 }}>
      <h1 className="h3 fw-bold">Methodology</h1>
      <p className="text-muted-cl">
        Annual footprint (kg CO₂e) = Transport + Long-distance travel + Home energy + Food + Shopping &amp; waste + Digital life.
        Each activity is quantity × emission factor, converted to a year and to one person. Basis: {data.basis}.
      </p>
      <div className="cl-card mb-3">
        <h2>Formulas</h2>
        <table className="table table-sm mb-0">
          <tbody>{FORMULAS.map(([k, v]) => <tr key={k}><th scope="row" className="fw-semibold" style={{ width: '14rem' }}>{k}</th><td>{v}</td></tr>)}</tbody>
        </table>
      </div>
      <div className="cl-card mb-3">
        <h2>Emission factors (factors.json, version {data.version})</h2>
        <div className="table-responsive">
          <table className="table table-sm small mb-0">
            <thead><tr><th>Factor</th><th className="text-end">Value</th><th>Unit</th><th>Source</th><th>Year</th><th>Confidence</th></tr></thead>
            <tbody>
              {Object.entries(data.factors).map(([id, f]) => (
                <tr key={id}><td>{f.label}</td><td className="text-end num">{f.value}</td><td>{f.unit}</td><td>{f.source}</td><td className="num">{f.year}</td><td>{f.confidence}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="cl-card">
        <h2>Assumptions and limits</h2>
        <ul className="mb-0">
          <li>Results are per person per year; household items are divided by household members.</li>
          <li>Public infrastructure, government services and the embodied carbon of homes and vehicles are not included.</li>
          <li>Digital-life numbers are rough and marked low confidence.</li>
          <li>Factors are averages; a specific car, AC or diet can differ. Rupee values use typical Delhi NCR prices from November 2026.</li>
          <li>Unanswered questions use the selected profile's typical value and are marked "assumed".</li>
        </ul>
      </div>
    </div>
  )
}

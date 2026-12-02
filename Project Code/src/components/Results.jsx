import { useState } from 'react'
import Dashboard from './Dashboard.jsx'
import ActionPlan from './ActionPlan.jsx'
import WhatIfLab from './WhatIfLab.jsx'
import History from './History.jsx'

const TABS = [
  ['dashboard', 'Dashboard'],
  ['plan', 'Action plan'],
  ['whatif', 'What-If Lab'],
  ['history', 'History'],
]

export default function Results(props) {
  const [tab, setTab] = useState('dashboard')
  return (
    <div className="container py-4">
      <div className="cl-tabs mb-4" role="tablist" aria-label="Results sections">
        {TABS.map(([id, label]) => (
          <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls={`panel-${id}`}
            className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'dashboard' && <Dashboard {...props} onPlan={() => setTab('plan')} />}
        {tab === 'plan' && <ActionPlan {...props} />}
        {tab === 'whatif' && <WhatIfLab {...props} />}
        {tab === 'history' && <History {...props} />}
      </div>
    </div>
  )
}

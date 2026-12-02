import { useEffect, useMemo, useState } from 'react'
import Navbar from './components/Navbar.jsx'
import Landing from './components/Landing.jsx'
import Setup from './components/Setup.jsx'
import Wizard from './components/Wizard.jsx'
import Calculating from './components/Calculating.jsx'
import Results from './components/Results.jsx'
import Methodology from './components/Methodology.jsx'
import Footer from './components/Footer.jsx'
import { ThemeContext } from './ThemeContext.js'
import { calculate, estimateRange, ecoGrade } from './utils/calc.js'
import { buildTips } from './utils/tips.js'
import { PERSONAS, DIET_PRESETS, accuracyOf } from './utils/questions.js'
import { load, save, clearAll, addHistory } from './utils/storage.js'
import { decodeShare } from './utils/share.js'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// The factor and tip files are fetched once, in parallel, when the app starts.
async function loadData() {
  const [factors, tips] = await Promise.all(
    ['./data/factors.json', './data/tips.json'].map(async (url) => {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`Could not load ${url} (HTTP ${res.status})`)
      return res.json()
    }),
  )
  return { factors, tips }
}

export default function App() {
  const draft = load('draft', null)
  const [data, setData] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [theme, setTheme] = useState(() => load('theme', 'light'))
  const [screen, setScreen] = useState(draft?.finished ? 'results' : 'landing')
  const [mode, setMode] = useState(draft?.mode || 'quick')
  const [persona, setPersona] = useState(draft?.persona || 'student')
  const [inputs, setInputs] = useState(draft?.inputs || PERSONAS.student.values)
  const [touched, setTouched] = useState(draft?.touched || [])
  const [step, setStep] = useState(0)
  const [history, setHistory] = useState(() => load('history', []))
  const [friend] = useState(() => decodeShare(window.location.hash))

  useEffect(() => {
    loadData()
      .then(setData)
      .catch((err) => setLoadError(err.message))
  }, [])

  useEffect(() => {
    document.documentElement.dataset.bsTheme = theme
    save('theme', theme)
  }, [theme])

  useEffect(() => {
    // A refresh on the results page comes back to the results (edge case in PRD section 14).
    save('draft', { mode, persona, inputs, touched, finished: screen === 'results' })
  }, [mode, persona, inputs, touched, screen])

  // Everything below is derived from the inputs, so it is always in sync (FR-6).
  const result = useMemo(() => (data ? calculate(inputs, data.factors) : null), [inputs, data])
  const accuracy = useMemo(() => accuracyOf(inputs, mode, touched), [inputs, mode, touched])
  const range = useMemo(() => (result ? estimateRange(result.total, mode, accuracy) : null), [result, mode, accuracy])
  const tips = useMemo(() => (data ? buildTips(inputs, data.factors, data.tips) : []), [inputs, data])

  function choosePersona(id) {
    // A household size the user typed is kept; otherwise the profile's typical size is used.
    const keepHousehold = touched.includes('household')
    setPersona(id)
    setInputs((prev) => ({ ...PERSONAS[id].values, household: keepHousehold ? prev.household : PERSONAS[id].values.household }))
    setTouched((t) => t.filter((k) => k === 'household'))
  }

  function updateInput(id, value, isAnswer = true) {
    setInputs((prev) => {
      const next = { ...prev, [id]: value }
      return id === 'diet' ? { ...next, ...DIET_PRESETS[value] } : next
    })
    setTouched((t) => (isAnswer ? (t.includes(id) ? t : [...t, id]) : t.filter((k) => k !== id)))
  }

  function resetInput(id) {
    updateInput(id, PERSONAS[persona].values[id], false)
  }

  function startWizard() {
    setStep(0)
    setScreen('wizard')
  }

  async function finish() {
    setScreen('calculating')
    await wait(900)
    const entry = {
      date: new Date().toISOString(),
      total: Math.round(result.total),
      categories: result.byCategory.map((c) => Math.round(c.kg)),
      mode,
      accuracy: Math.round(accuracy * 100),
    }
    const next = addHistory(history, entry)
    setHistory(next)
    save('history', next)
    setScreen('results')
    window.scrollTo(0, 0)
  }

  function resetAll() {
    if (!window.confirm('Delete all saved answers, results, history and your challenge progress from this browser?')) return
    clearAll()
    setHistory([])
    setTouched([])
    setInputs(PERSONAS.student.values)
    setPersona('student')
    setMode('quick')
    setScreen('landing')
  }

  let page
  if (loadError) {
    page = (
      <div className="container py-5" role="alert">
        <h1 className="h4">The emission factors could not be loaded</h1>
        <p className="text-muted-cl">{loadError}. Check your connection and reload the page.</p>
      </div>
    )
  } else if (!data || !result) {
    page = <Calculating text="Loading emission factors…" />
  } else if (screen === 'landing') {
    page = <Landing onStart={() => setScreen('setup')} friend={friend} hasResult={history.length > 0} onResults={() => setScreen('results')} />
  } else if (screen === 'setup') {
    page = (
      <Setup mode={mode} setMode={setMode} persona={persona} onPersona={choosePersona}
        household={inputs.household} onHousehold={(v) => updateInput('household', v)} onNext={startWizard} />
    )
  } else if (screen === 'wizard') {
    page = (
      <Wizard mode={mode} inputs={inputs} touched={touched} step={step} setStep={setStep}
        onChange={updateInput} onReset={resetInput} result={result} range={range} accuracy={accuracy}
        onBack={() => setScreen('setup')} onFinish={finish} />
    )
  } else if (screen === 'calculating') {
    page = <Calculating text="Adding up your year…" />
  } else if (screen === 'methodology') {
    page = <Methodology data={data.factors} />
  } else {
    page = (
      <Results data={data.factors} inputs={inputs} result={result} range={range} accuracy={accuracy} mode={mode}
        grade={ecoGrade(result.total)} tips={tips} history={history} friend={friend}
        onEdit={startWizard} onReset={resetAll} onMethodology={() => setScreen('methodology')} />
    )
  }

  return (
    <ThemeContext.Provider value={theme}>
      <Navbar screen={screen} setScreen={setScreen} hasResult={history.length > 0} theme={theme}
        onTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />
      <main>{page}</main>
      <Footer />
    </ThemeContext.Provider>
  )
}

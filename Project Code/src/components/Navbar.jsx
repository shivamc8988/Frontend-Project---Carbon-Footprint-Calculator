export default function Navbar({ screen, setScreen, hasResult, theme, onTheme }) {
  const link = (id, label) => (
    <button type="button" className={`nav-btn ${screen === id ? 'active' : ''}`} aria-current={screen === id ? 'page' : undefined}
      onClick={() => setScreen(id)}>
      {label}
    </button>
  )
  return (
    <nav className="cl-nav" aria-label="Main">
      <div className="container d-flex align-items-center gap-1 py-2 flex-wrap">
        <a className="cl-brand me-auto" href="#" onClick={(e) => { e.preventDefault(); setScreen('landing') }}>
          <span className="cl-brand-mark" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 16 16"><path d="M3 10c2-5 7-5 9-6 0 0 0 6-6 8" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </span>
          CarbonLens
        </a>
        {link('setup', 'Calculate')}
        {hasResult && link('results', 'My results')}
        {link('methodology', 'Methodology')}
        <button type="button" className="nav-btn" onClick={onTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
          {theme === 'dark' ? '☀ Light' : '☾ Dark'}
        </button>
      </div>
    </nav>
  )
}

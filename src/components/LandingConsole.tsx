import { useEffect, useRef, useState } from 'react'

interface LandingConsoleProps {
  login: string
  onLoginChange: (val: string) => void
  year: number
  maxYear: number
  onYearChange: (val: number) => void
  timezone: string
  onTimezoneChange: (val: string) => void
  token: string
  onTokenChange: (val: string) => void
  status: string
  error: string
  onGenerate: () => void
}

function YearCard({ year, login, busy }: { year: number; login: string; busy: boolean }) {
  return (
    <div className={`lc-hero-card-showcase ${busy ? 'is-accelerating' : ''}`} aria-hidden="true">
      <div className="lc-showcase-card">
        <div className="holo-metallic-rim" />
        <strong className="cover-year">{year}</strong>
        <svg className="engraving" viewBox="0 0 260 220" fill="none">
          <defs>
            <linearGradient id="foil" x2="1" y2="1">
              <stop stopColor="#91daff"/><stop offset=".33" stopColor="#fff6cf"/>
              <stop offset=".62" stopColor="#e8a854"/><stop offset="1" stopColor="#fa9cff"/>
            </linearGradient>
          </defs>
          <g stroke="url(#foil)" strokeWidth=".65" opacity=".8">
            {Array.from({ length: 42 }, (_, i) => (
              <ellipse key={i} cx="130" cy="110" rx="95" ry="62" transform={`rotate(${i * 180 / 42} 130 110)`} />
            ))}
          </g>
          <g stroke="url(#foil)" strokeWidth="6" strokeLinecap="round">
            <path d="M111 84v52m0-8c0-28 40-9 40-36" />
            <circle cx="111" cy="76" r="8"/><circle cx="111" cy="144" r="8"/><circle cx="151" cy="84" r="8"/>
          </g>
          <path fill="#fff8d6" d="M204 29q0 17 17 17-17 0-17 17 0-17-17-17 17 0 17-17M51 158q0 12 12 12-12 0-12 12 0-12-12-12 12 0 12-12" />
        </svg>
        <strong className="cover-owner">{login ? `@${login}` : 'Year in Git'}</strong>
        <div className="holo-iridescent-foil is-auto" />
        <div className="holo-diagonal-beam is-auto" />
      </div>
    </div>
  )
}

const TIMEZONES = [
  ['Asia/Shanghai', '北京时间'],
  ['Asia/Tokyo', '东京时间'],
  ['Europe/London', '伦敦时间'],
  ['America/New_York', '纽约时间'],
  ['UTC', 'UTC'],
] as const

function Chevron({ sideways = false }: { sideways?: boolean }) {
  return (
    <svg className={`lc-control-chevron ${sideways ? 'is-sideways' : ''}`} viewBox="0 0 12 12" aria-hidden="true">
      <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function LandingConsole({
  login, onLoginChange, year, maxYear, onYearChange, timezone, onTimezoneChange,
  token, onTokenChange, status, error, onGenerate,
}: LandingConsoleProps) {
  const busy = !!status
  const controlsRef = useRef<HTMLDivElement>(null)
  const [openMenu, setOpenMenu] = useState<'year' | 'timezone' | null>(null)
  const [optionsOpen, setOptionsOpen] = useState(false)
  const [showToken, setShowToken] = useState(false)
  const [initialTimezone] = useState(timezone)
  const hasCustomOptions = timezone !== initialTimezone || token.trim().length > 0
  const timezoneLabel = TIMEZONES.find(([value]) => value === timezone)?.[1] ?? timezone

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!controlsRef.current?.contains(event.target as Node)) setOpenMenu(null)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenu(null)
    }
    document.addEventListener('mousedown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <section className="lc-landing">
      <YearCard login={login} year={year} busy={busy} />
      <div className="lc-landing-main">
        <h1>这一年，你在 GitHub<br />留下了什么？</h1>
        <form className="lc-query-form" onSubmit={e => { e.preventDefault(); onGenerate() }}>
          <div className="lc-input-hero-row">
            <span className="lc-input-at" aria-hidden="true">@</span>
            <input className="lc-username-input" aria-label="GitHub 用户名" value={login}
              onChange={e => onLoginChange(e.target.value.trim().replace(/^@/, ''))}
              placeholder="GitHub 用户名" autoCapitalize="none" spellCheck={false}
              autoComplete="off" disabled={busy} />
            <button type="submit" className="lc-submit-btn" disabled={busy}>
              {busy ? '生成中…' : '查看年度报告'}
            </button>
          </div>

          <div className="entry-options" ref={controlsRef}>
            <div className="lc-entry-toolbar">
              <div className="lc-select-shell">
                <button
                  type="button"
                  className={`lc-text-trigger ${openMenu === 'year' ? 'is-open' : ''}`}
                  disabled={busy}
                  aria-haspopup="listbox"
                  aria-expanded={openMenu === 'year'}
                  onClick={() => setOpenMenu(current => current === 'year' ? null : 'year')}
                >
                  <span>{year} 年</span>
                  <Chevron />
                </button>
                <div className={`lc-dropdown-menu lc-year-menu ${openMenu === 'year' ? 'is-open' : ''}`} role="listbox" aria-label="报告年份">
                  {Array.from({ length: maxYear - 2007 }, (_, i) => {
                    const value = maxYear - i
                    return (
                      <button
                        key={value}
                        type="button"
                        role="option"
                        aria-selected={year === value}
                        className={year === value ? 'is-selected' : ''}
                        onClick={() => {
                          onYearChange(value)
                          setOpenMenu(null)
                        }}
                      >
                        {value} 年
                      </button>
                    )
                  })}
                </div>
              </div>

              <span className="lc-entry-divider" aria-hidden="true" />

              <button
                type="button"
                className={`lc-text-trigger lc-more-trigger ${optionsOpen ? 'is-open' : ''}`}
                aria-expanded={optionsOpen}
                onClick={() => {
                  if (optionsOpen && openMenu === 'timezone') setOpenMenu(null)
                  setOptionsOpen(current => !current)
                }}
              >
                <span>更多选项</span>
                {hasCustomOptions && <i className="lc-custom-dot" aria-label="已设置自定义选项" />}
                <Chevron sideways />
              </button>
            </div>

            <div className={`lc-advanced-options ${optionsOpen ? 'is-open' : ''}`} aria-hidden={!optionsOpen}>
              <div className={`lc-option-row ${openMenu === 'timezone' ? 'is-active' : ''}`}>
                <span className="lc-option-label">统计时区</span>
                <div className="lc-option-control lc-select-shell">
                  <button
                    type="button"
                    className="lc-option-select-trigger"
                    disabled={busy}
                    aria-haspopup="listbox"
                    aria-expanded={openMenu === 'timezone'}
                    onClick={() => setOpenMenu(current => current === 'timezone' ? null : 'timezone')}
                  >
                    <span>{timezoneLabel}</span>
                    <Chevron />
                  </button>
                  <div className={`lc-dropdown-menu lc-timezone-menu ${openMenu === 'timezone' ? 'is-open' : ''}`} role="listbox" aria-label="统计时区">
                    {TIMEZONES.map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        role="option"
                        aria-selected={timezone === value}
                        className={timezone === value ? 'is-selected' : ''}
                        onClick={() => {
                          onTimezoneChange(value)
                          setOpenMenu(null)
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lc-option-row">
                <label className="lc-option-label" htmlFor="github-token">GitHub Token</label>
                <div className="lc-option-control lc-token-control">
                  <input
                    id="github-token"
                    type={showToken ? 'text' : 'password'}
                    autoComplete="off"
                    value={token}
                    onChange={e => onTokenChange(e.target.value)}
                    disabled={busy}
                    placeholder="可选，请求受限时填写"
                  />
                  <button type="button" className="lc-token-toggle" onClick={() => setShowToken(value => !value)} disabled={busy}>
                    {showToken ? '隐藏' : '显示'}
                  </button>
                </div>
              </div>

              <small>仅在请求受限时需要，只发送给 GitHub，不保存在本地。</small>
            </div>
          </div>

          {busy && <div className="lc-status-line" role="status">{status}</div>}
          {error && <p className="lc-error-box" role="alert">{error}</p>}
        </form>
      </div>
    </section>
  )
}

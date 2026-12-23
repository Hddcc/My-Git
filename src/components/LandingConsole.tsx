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

export function LandingConsole({
  login, onLoginChange, year, maxYear, onYearChange, timezone, onTimezoneChange,
  token, onTokenChange, status, error, onGenerate,
}: LandingConsoleProps) {
  const busy = !!status
  return (
    <section className="lc-landing">
      <YearCard login={login} year={year} busy={busy} />
      <div className="lc-landing-main">
        <h1>这一年，你在 GitHub<br />留下了什么？</h1>
        <p className="lc-landing-sub">
          用公开提交和项目，回顾你的 {year} 年{year === maxYear ? ' · 截至今天' : ''}。
        </p>
        <form onSubmit={e => { e.preventDefault(); onGenerate() }}>
          <div className="lc-input-hero-row">
            <span aria-hidden="true">@</span>
            <input className="lc-username-input" aria-label="GitHub 用户名" value={login}
              onChange={e => onLoginChange(e.target.value.trim().replace(/^@/, ''))}
              placeholder="GitHub 用户名" autoCapitalize="none" spellCheck={false}
              autoComplete="off" disabled={busy} />
            <button type="submit" className="lc-submit-btn" disabled={busy}>
              {busy ? '生成中…' : '查看年度报告'}
            </button>
          </div>
          <div className="entry-options">
            <select aria-label="报告年份" value={year} onChange={e => onYearChange(Number(e.target.value))} disabled={busy}>
              {Array.from({ length: maxYear - 2007 }, (_, i) => (
                <option key={i} value={maxYear - i}>{maxYear - i} 年</option>
              ))}
            </select>
            <details>
              <summary>更多选项</summary>
              <label>统计时区
                <select value={timezone} onChange={e => onTimezoneChange(e.target.value)} disabled={busy}>
                  <option value="Asia/Shanghai">北京时间</option>
                  <option value="Asia/Tokyo">东京时间</option>
                  <option value="Europe/London">伦敦时间</option>
                  <option value="America/New_York">纽约时间</option>
                  <option value="UTC">UTC</option>
                </select>
              </label>
              <label>GitHub Token（可选）
                <input type="password" autoComplete="off" value={token} onChange={e => onTokenChange(e.target.value)} disabled={busy} />
              </label>
              <small>仅在请求受限时需要。只发送给 GitHub，不保存在本地。</small>
            </details>
          </div>
          {busy && <div className="lc-status-line" role="status">{status}</div>}
          {error && <p className="lc-error-box" role="alert">{error}</p>}
        </form>
      </div>
    </section>
  )
}

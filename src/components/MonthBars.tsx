interface MonthBarsProps {
  months: number[]
  peak: number
  warmMagazine?: boolean
  obsidianTheme?: boolean
  emeraldTheme?: boolean
  sapphireTheme?: boolean
}

export function MonthBars({ months, peak, warmMagazine = false, obsidianTheme = false, emeraldTheme = false, sapphireTheme = false }: MonthBarsProps) {
  const fixedBaseline = obsidianTheme || emeraldTheme || sapphireTheme
  return (
    <div className="lc-bars">
      {months.map((n, i) => {
        const high = n === peak && peak > 0
        const ratio = n / Math.max(1, peak)
        return (
          <div
            className={`lc-bar-col ${high ? 'is-peak' : ''}`.trim()}
            key={i}
            aria-label={`${i + 1} 月 ${n} 次提交`}
          >
            <span className="lc-bar-val">
              {high && <i className="lc-max-tag">峰值</i>}
              <b>{n >= 10000 ? `${Math.round(n / 1000)}k` : n}</b>
            </span>
            <div className="lc-bar-well">
              <div
                className={fixedBaseline && n === 0 ? 'lc-bar-fill is-zero' : 'lc-bar-fill'}
                style={{
                  height: warmMagazine || fixedBaseline
                    ? n === 0
                      ? '3px'
                      : `${Math.max(12, Math.round(ratio * 100))}%`
                    : `${n === 0 ? 6 : Math.max(12, Math.round(ratio * 100))}%`,
                }}
              />
            </div>
            <span className="lc-bar-month">{i + 1}月</span>
          </div>
        )
      })}
    </div>
  )
}

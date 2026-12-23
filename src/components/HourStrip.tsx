interface HourStripProps {
  hours: number[]
  peak: number
}

function getHeatLevel(ratio: number, count: number): number {
  if (count <= 0) return 0
  if (ratio >= 0.85) return 4
  if (ratio >= 0.55) return 3
  if (ratio >= 0.25) return 2
  return 1
}

export function HourStrip({ hours, peak }: HourStripProps) {
  if (peak <= 0) return null
  const peakHour = hours.indexOf(peak)

  return (
    <div className="lc-heat-block" aria-label="24 小时提交时段分布">
      <div className="lc-heat-head">
        <span>24 小时活跃分布</span>
        <strong>
          最常在 {String(peakHour).padStart(2, '0')}:00 前后
        </strong>
      </div>
      <div className="lc-heat-grid">
        {hours.map((count, h) => {
          const ratio = count / peak
          const lvl = getHeatLevel(ratio, count)
          const isPeak = h === peakHour
          return (
            <div
              key={h}
              className={`lc-heat-cell lvl-${lvl} ${isPeak ? 'is-peak' : ''}`.trim()}
              title={`${String(h).padStart(2, '0')}:00 — ${count} 次提交`}
            >
              <span>{String(h).padStart(2, '0')}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

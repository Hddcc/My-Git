import type { CardKind, DimensionBar } from '../types/deck'

/**
 * Faceted 3D-look metallic & crystal emblems for each annual report chapter.
 */
export function CardMedalCrest({ kind }: { kind: CardKind }) {
  switch (kind) {
    case 'cover':
      return (
        <svg className="medal-crest-svg" viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <linearGradient id="g-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFF7D6" />
              <stop offset="45%" stopColor="#F5C469" />
              <stop offset="100%" stopColor="#B4781A" />
            </linearGradient>
          </defs>
          <polygon
            points="32,4 56,18 56,46 32,60 8,46 8,18"
            fill="rgba(245,196,105,0.14)"
            stroke="url(#g-gold)"
            strokeWidth="2"
          />
          <polygon
            points="32,12 49,22 49,42 32,52 15,42 15,22"
            fill="rgba(245,196,105,0.22)"
            stroke="#FDE68A"
            strokeWidth="1"
          />
          <path
            d="M32 18 L36 27 L46 28 L38.5 35 L40.5 45 L32 40 L23.5 45 L25.5 35 L18 28 L28 27 Z"
            fill="url(#g-gold)"
          />
        </svg>
      )

    case 'score':
      return (
        <svg className="medal-crest-svg" viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <linearGradient id="g-amber" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
          </defs>
          <polygon
            points="32,5 54,24 32,59 10,24"
            fill="rgba(245,158,11,0.18)"
            stroke="url(#g-amber)"
            strokeWidth="2"
          />
          <polygon points="32,5 54,24 32,30" fill="rgba(254,240,138,0.45)" />
          <polygon points="32,5 10,24 32,30" fill="rgba(245,158,11,0.3)" />
          <polygon points="32,30 54,24 32,59" fill="rgba(234,88,12,0.42)" />
        </svg>
      )

    case 'rhythm':
      return (
        <svg className="medal-crest-svg" viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <linearGradient id="g-emerald" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#A7F3D0" />
              <stop offset="50%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>
          <rect
            x="10"
            y="10"
            width="44"
            height="44"
            rx="10"
            fill="rgba(52,211,153,0.14)"
            stroke="url(#g-emerald)"
            strokeWidth="2"
          />
          <rect x="18" y="18" width="11" height="11" rx="2.5" fill="#10B981" opacity="0.45" />
          <rect x="35" y="18" width="11" height="11" rx="2.5" fill="url(#g-emerald)" />
          <rect x="18" y="35" width="11" height="11" rx="2.5" fill="#6EE7B7" />
          <rect x="35" y="35" width="11" height="11" rx="2.5" fill="#059669" opacity="0.7" />
        </svg>
      )

    case 'repos':
      return (
        <svg className="medal-crest-svg" viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <linearGradient id="g-cyan" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="50%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>
          </defs>
          <path
            d="M32 6 L54 15 V33 C54 46 44 55 32 59 C20 55 10 46 10 33 V15 Z"
            fill="rgba(56,189,248,0.16)"
            stroke="url(#g-cyan)"
            strokeWidth="2"
          />
          <circle cx="24" cy="24" r="4" fill="#BAE6FD" />
          <circle cx="40" cy="28" r="4" fill="#38BDF8" />
          <circle cx="24" cy="42" r="4" fill="#BAE6FD" />
          <path d="M24 28 V38 M24 33 C32 33 40 33 40 28" stroke="#BAE6FD" strokeWidth="2.2" fill="none" />
        </svg>
      )

    case 'stack':
      return (
        <svg className="medal-crest-svg" viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <linearGradient id="g-violet" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5D0FE" />
              <stop offset="50%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
          <polygon
            points="32,7 55,20 32,33 9,20"
            fill="rgba(192,132,252,0.38)"
            stroke="url(#g-violet)"
            strokeWidth="1.8"
          />
          <polyline
            points="9,31 32,44 55,31"
            fill="none"
            stroke="#E9D5FF"
            strokeWidth="2.2"
          />
          <polyline
            points="9,41 32,54 55,41"
            fill="none"
            stroke="url(#g-violet)"
            strokeWidth="2.2"
          />
        </svg>
      )

    case 'archive':
      return (
        <svg className="medal-crest-svg" viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <linearGradient id="g-plat" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="48%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <circle
            cx="32"
            cy="32"
            r="25"
            fill="rgba(253,230,138,0.14)"
            stroke="url(#g-plat)"
            strokeWidth="2"
          />
          <circle
            cx="32"
            cy="32"
            r="18"
            fill="none"
            stroke="#FDE68A"
            strokeDasharray="3 3"
            strokeWidth="1.2"
          />
          <polygon
            points="32,16 36,28 48,32 36,36 32,48 28,36 16,32 28,28"
            fill="url(#g-plat)"
          />
        </svg>
      )
  }
}

/**
 * 6-Axis Annual Coding Profile Radar Chart SVG
 */
interface RadarProps {
  dimensions: DimensionBar[]
  warmMagazine?: boolean
  obsidianTheme?: boolean
  emeraldTheme?: boolean
  sapphireTheme?: boolean
}

export function SixAxisRadar({ dimensions, warmMagazine = false, obsidianTheme = false, emeraldTheme = false, sapphireTheme = false }: RadarProps) {
  const compact = warmMagazine || obsidianTheme || emeraldTheme || sapphireTheme
  const palette = sapphireTheme ? {
    grid: 'rgba(147,197,253,.22)', fill: '#4E9BFF', stroke: '#68B5FF',
    point: '#060B18', outline: '#B5DEFF', label: '#A9BDD9',
  } : emeraldTheme ? {
    grid: 'rgba(126,232,200,.22)', fill: '#3EE0A2', stroke: '#4CE5B0',
    point: '#071311', outline: '#6BF0D0', label: '#A8C4BA',
  } : obsidianTheme ? {
    grid: 'rgba(230,201,139,.22)', fill: '#E6C27A', stroke: '#E6C27A',
    point: '#0E1118', outline: '#E6C27A', label: '#BDB6A9',
  } : undefined
  const grid = palette?.grid
  const cx = 140
  const cy = 112
  const maxR = compact ? 55 : 84
  const levels = [0.33, 0.66, 1]
  const plottedRatio = (ratio: number) => warmMagazine
    ? 0.22 + Math.max(0, Math.min(1, ratio)) * 0.78
    : Math.max(0.18, ratio)

  const pointAt = (idx: number, ratio: number) => {
    const angle = ((idx * 60 - 90) * Math.PI) / 180
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    }
  }

  const dataPoints = dimensions
    .map((d, i) => {
      const p = pointAt(i, plottedRatio(d.ratio))
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`
    })
    .join(' ')

  return (
    <svg className="radar-chart-svg" width={compact ? 204 : undefined} height={compact ? 164 : undefined} viewBox={compact ? '38 30 204 164' : '0 0 280 224'} preserveAspectRatio="xMidYMid meet" aria-label="年度开发者六维能力星图" style={compact ? { fontFamily: "'PingFang SC','Microsoft YaHei','Noto Sans SC',sans-serif" } : undefined}>
      {!palette && <defs>
        <linearGradient id="radar-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.48" />
          <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.34" />
        </linearGradient>
      </defs>}

      {/* Hexagonal grid rings */}
      {levels.map((lvl, li) => (
        <polygon
          key={li}
          points={dimensions
            .map((_, i) => {
              const p = pointAt(i, lvl)
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`
            })
            .join(' ')}
          fill="none"
          stroke={grid ?? (warmMagazine ? '#DDD4C6' : 'rgba(245, 196, 105, 0.22)')}
          strokeWidth={compact ? '1' : li === 2 ? '1.3' : '0.9'}
          strokeDasharray={sapphireTheme && li < 2 ? '2 3' : undefined}
        />
      ))}

      {/* Radial spokes */}
      {dimensions.map((_, i) => {
        const outer = pointAt(i, 1)
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={outer.x}
            y2={outer.y}
            stroke={grid ?? (warmMagazine ? '#DDD4C6' : 'rgba(245, 196, 105, 0.16)')}
            strokeWidth="0.9"
          />
        )
      })}

      {/* Data polygon */}
      <polygon
        points={dataPoints}
        fill={palette?.fill ?? (warmMagazine ? '#9E7030' : 'url(#radar-fill)')}
        fillOpacity={sapphireTheme ? '0.20' : palette ? '0.18' : warmMagazine ? '0.14' : undefined}
        stroke={palette?.stroke ?? (warmMagazine ? '#9E7030' : '#FDE68A')}
        strokeWidth={compact ? '1.6' : '2'}
      />

      {/* Glowing vertices & labels */}
      {dimensions.map((d, i) => {
        const v = pointAt(i, plottedRatio(d.ratio))
        const lbl = pointAt(i, compact ? 1.3 : 1.27)
        return (
          <g key={d.key}>
            <circle cx={v.x} cy={v.y} r={compact ? '3' : '3.4'} fill={palette?.point ?? (warmMagazine ? '#FBF9F4' : '#FFFBEB')} stroke={palette?.outline ?? (warmMagazine ? '#9E7030' : '#F59E0B')} strokeWidth="1.5" />
            <text
              x={lbl.x}
              y={lbl.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="radar-axis-label"
              style={compact ? { fill: palette?.label ?? '#595149', fontSize: '11px', fontWeight: 600 } : undefined}
            >
              {d.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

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
export function SixAxisRadar({ dimensions, warmMagazine = false }: { dimensions: DimensionBar[]; warmMagazine?: boolean }) {
  const cx = warmMagazine ? 114 : 140
  const cy = warmMagazine ? 74 : 112
  const maxR = warmMagazine ? 48 : 84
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
    <svg className="radar-chart-svg" width={warmMagazine ? 228 : undefined} height={warmMagazine ? 148 : undefined} viewBox={warmMagazine ? "0 0 228 148" : "0 0 280 224"} preserveAspectRatio="xMidYMid meet" aria-label="年度开发者六维能力星图" style={warmMagazine ? { fontFamily: "'PingFang SC','Microsoft YaHei','Noto Sans SC',sans-serif" } : undefined}>
      <defs>
        <linearGradient id="radar-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.48" />
          <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.34" />
        </linearGradient>
      </defs>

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
          stroke={warmMagazine ? '#D9D0C2' : 'rgba(245, 196, 105, 0.22)'}
          strokeWidth={warmMagazine ? '1' : li === 2 ? '1.3' : '0.9'}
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
            stroke={warmMagazine ? '#D9D0C2' : 'rgba(245, 196, 105, 0.16)'}
            strokeWidth="0.9"
          />
        )
      })}

      {/* Data polygon */}
      <polygon
        points={dataPoints}
        fill={warmMagazine ? '#B85334' : 'url(#radar-fill)'}
        fillOpacity={warmMagazine ? '0.14' : undefined}
        stroke={warmMagazine ? '#B85334' : '#FDE68A'}
        strokeWidth={warmMagazine ? '1.6' : '2'}
      />

      {/* Glowing vertices & labels */}
      {dimensions.map((d, i) => {
        const v = pointAt(i, plottedRatio(d.ratio))
        const lbl = pointAt(i, warmMagazine ? 1.3 : 1.27)
        return (
          <g key={d.key}>
            <circle cx={v.x} cy={v.y} r={warmMagazine ? '3' : '3.4'} fill={warmMagazine ? '#FBF9F5' : '#FFFBEB'} stroke={warmMagazine ? '#B85334' : '#F59E0B'} strokeWidth="1.5" />
            <text
              x={lbl.x}
              y={lbl.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="radar-axis-label"
              style={warmMagazine ? { fill: '#5C554E', fontSize: '14px', fontWeight: 600 } : undefined}
            >
              {d.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

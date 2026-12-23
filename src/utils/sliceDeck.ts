import type { Report } from '../collect'
import type { CardSlice, DimensionBar, NarrativeStory, SlicedDeck } from '../types/deck'

const DIMENSION_LABELS: Record<string, string> = {
  collaboration: '开源协作',
  community: '社区影响力',
  delivery: '版本交付',
  maker: '独立创造',
  depth: '项目深耕',
  light: '日常记录',
}

export const fmtNum = (n: number) => n.toLocaleString('zh-CN')

export function getReportPeriodLabel(year: number, now = new Date()): string {
  if (year === now.getFullYear()) {
    return `截至 ${now.getMonth() + 1} 月 ${now.getDate()} 日`
  }
  return `${year} 年全年`
}

/**
 * Smart default report year:
 * From March onward (especially year-end Q4), default to the current year (e.g. 2026 in Dec 2026).
 * Only in Jan/Feb default to the just-finished previous year.
 */
export function getDefaultReportYear(now = new Date()): number {
  return now.getMonth() >= 2 ? now.getFullYear() : now.getFullYear() - 1
}

/**
 * Slices a user's annual GitHub report into 6 clean, user-facing collectible chapter cards.
 */
export function sliceReportDeck(report: Report, story: NarrativeStory): SlicedDeck {
  const deckKey = `${report.user.login}-${report.year}-${report.totals.commits}`

  const rawScores = story.scores
  const entries = Object.entries(rawScores)
  const maxScore = Math.max(1, ...entries.map(([, v]) => v))
  const dimensions: DimensionBar[] = entries.map(([key, score]) => ({
    key,
    label: DIMENSION_LABELS[key] || key,
    score: Math.round(score),
    ratio: Math.min(1, Math.max(0.08, score / maxScore)),
  }))

  const topRepo = story.repos[0]
  const topLang = story.languages[0]
  const total = 6

  const definitions: Omit<CardSlice, 'index' | 'total' | 'slotLabel'>[] = [
    {
      id: 'cover',
      chapter: '年度名片',
      accentHex: '#F5C469',
      title: '年度名片',
      subtitle: story.kicker,
      metricPreview: `${report.year}`,
    },
    {
      id: 'score',
      chapter: '年度足迹',
      accentHex: '#F59E0B',
      title: '年度足迹',
      subtitle: story.hero.label,
      metricPreview: `${fmtNum(story.hero.value)} ${story.hero.unit || ''}`.trim(),
    },
    {
      id: 'rhythm',
      chapter: '代码时刻',
      accentHex: '#34D399',
      title: '代码时刻',
      subtitle: story.clock ? `${story.clock}最活跃` : `活跃 ${story.cycle.active} 个月`,
      metricPreview: story.cycle.month || `${report.longestStreak} 天连续`,
    },
    {
      id: 'repos',
      chapter: '主力仓库',
      accentHex: '#38BDF8',
      title: '主力仓库',
      subtitle: topRepo ? topRepo.name : '公开仓库',
      metricPreview: topRepo ? `${fmtNum(topRepo.commits)} 次提交` : `${fmtNum(report.user.public_repos)} 个仓库`,
    },
    {
      id: 'stack',
      chapter: '常用语言',
      accentHex: '#C084FC',
      title: '常用语言',
      subtitle: topLang ? `最常用 ${topLang}` : '技术偏好',
      metricPreview: story.languages.length ? `${story.languages.length} 种语言` : '技术栈',
    },
    {
      id: 'archive',
      chapter: '年度收官',
      accentHex: '#FDE68A',
      title: '年度收官',
      subtitle: `${report.year} 年代码记录`,
      metricPreview: `${report.year} 年回顾`,
    },
  ]

  const cards: CardSlice[] = definitions.map((def, idx) => ({
    ...def,
    index: idx,
    total,
    slotLabel: `0${idx + 1}`,
  }))

  const hourPeak = Math.max(0, ...report.hours)

  return {
    report,
    story,
    periodLabel: getReportPeriodLabel(report.year),
    deckKey,
    cards,
    dimensions,
    hourPeak,
  }
}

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

// Fixed benchmarks, independent of the personality scores and the other axes.
// A count equal to halfScale earns half of this component's weight.
function scaled(count: number, halfScale: number) {
  return count / (count + halfScale)
}

function scoreDimensions(report: Report): DimensionBar[] {
  const { totals, user, repos, unavailableMetrics = [] } = report
  const { pullRequests, mergedPullRequests, issues, releases, commits, createdRepositories } = totals
  const activeDays = Object.values(report.daily ?? {}).filter(n => n > 0).length
  const activeMonths = report.months.filter(n => n > 0).length / 12
  const activeNew = repos.filter(r => r.commits > 0 && r.created_at?.startsWith(`${report.year}-`)).length
  const top = repos.reduce((max, r) => Math.max(max, r.commits), 0)
  const concentration = commits ? top / commits : 0
  const published = scaled(user.public_repos, 15)
  const activeProjects = scaled(totals.participatedRepositories, 4)

  const ratios = {
    collaboration: 0.35 * scaled(pullRequests, 12) + 0.45 * scaled(mergedPullRequests, 8)
      + 0.20 * scaled(issues, 8),
    community: unavailableMetrics.includes('followers')
      ? published : 0.75 * scaled(user.followers, 30) + 0.25 * published,
    delivery: unavailableMetrics.includes('releases')
      ? activeProjects : 0.80 * scaled(releases, 4) + 0.20 * activeProjects,
    maker: 0.40 * scaled(createdRepositories, 5) + 0.60 * scaled(activeNew, 3),
    // Gate concentration and year-wide continuity by volume, so one commit cannot dominate.
    depth: scaled(top, 80) * (0.65 + 0.20 * concentration + 0.15 * activeMonths),
    light: 0.50 * scaled(activeDays, 60) + 0.25 * scaled(report.longestStreak, 10)
      + 0.25 * activeMonths,
  }

  return Object.entries(ratios).map(([key, value]) => {
    const ratio = Math.min(1, Math.max(0, value))
    return { key, label: DIMENSION_LABELS[key], score: Math.round(100 * ratio), ratio }
  })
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

  const dimensions = scoreDimensions(report)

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

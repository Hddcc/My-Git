import type { Report } from './collect'

export function calendar({daily, year}: Pick<Report,'daily'|'year'>) {
  const start = Date.UTC(year, 0, 1)
  const cells = Array<number>((Date.UTC(year + 1, 0, 1) - start) / 86400000).fill(0)
  for (const [date,count] of Object.entries(daily || {})) {
    const index = (Date.parse(date) - start) / 86400000
    if (Number.isInteger(index) && index >= 0 && index < cells.length) cells[index] += count
  }
  return cells
}


const sum = (values: number[]) => values.reduce((a,b) => a + b, 0)
const ratio = (a: number, b: number) => b ? a / b : 0
const log = (n: number) => Math.log2(1 + n)

export function rhythm(months: number[], streak: number) {
  const total = sum(months), peak = Math.max(0, ...months), active = months.filter(Boolean).length
  const month = peak ? `${months.indexOf(peak) + 1} 月` : ''
  const single = ratio(peak, total)
  const quiet = months.findIndex(n => n > 0)
  // Require active endpoints so zero-padding can't turn one spike into a cluster.
  const windows = []
  for (const size of [2, 3]) {
    for (let i = 0; i + size <= months.length; i++) {
      const slice = months.slice(i, i + size)
      if (slice[0] && slice[size - 1]) windows.push({ start: i + 1, end: i + size, share: ratio(sum(slice), total) })
    }
  }
  windows.sort((a,b) => b.share - a.share)
  const burst = windows.find(w => quiet >= 3 && w.start === quiet + 1 && w.share > .6)
  const best = windows[0]
  let note = !total ? ''
    : burst ? `前 ${quiet} 个月几乎一片空白，到了 ${burst.start} 至 ${burst.end} 月提交突然密了起来。`
    : best?.share > .6 ? `${best.start} 月到 ${best.end} 月贡献了全年 ${Math.round(best.share * 100)}% 的提交，那几个月明显最忙。`
    : single > .35 ? `这一年的提交主要集中在 ${month}，单月就占了全年的 ${Math.round(single * 100)}%。`
    : active >= 8 ? `12 个月里有 ${active} 个月都亮着绿格子，整年的推进节奏一直很稳。`
    : `全年有 ${active} 个月亮过绿格子，主要集中在 ${month}前后。`
  if (streak >= 7) note += `最久连续提交了 ${streak} 天，一直没让绿格子断档。`
  return { peak, month, active, note }
}

function formatDay(date: string, year: number) {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return ''
  const [y,m,d] = date.split('-').map(Number)
  return y === year && new Date(Date.UTC(y,m-1,d)).toISOString().startsWith(date) ? `${m} 月 ${d} 日` : ''
}

const periods = [
  [5, '凌晨', '前后 / ', '键盘还没停下来', '这个点还没关电脑，多半是在解决最后那几个报错。'],
  [11, '上午', '前后 / ', '提交记录最密集', '趁上午精力最好，先把最花心思的逻辑写完。'],
  [12, '中午', '前后 / ', '也没怎么停下手', '趁着午间空档，顺手把想好的改动推进仓库。'],
  [17, '下午', '前后 / ', '写代码手感最顺', '午后进入工作状态，这段时间的推进节奏最稳。'],
  [21, '晚上', '以后 / ', '最常打开的时段', '忙完白天的工作，晚上专门留出时间写自己的代码。'],
  [23, '夜里', '前后 / ', '习惯推一次代码', '习惯在睡前把当天的改动推上去再收工。'],
] as const

function formatPeakHour(hour: number) {
  const period = periods.find(([end]) => hour <= end)
  if (hour < 0 || !period) return { clock: '', timeHeading: [], timeNote: '' }
  const [, prefix, suffix, line, timeNote] = period
  const clock = `${prefix} ${hour % 12 || 12} 点`
  return { clock, timeHeading: [clock + suffix, line], timeNote }
}

function languageCopy(data: Report['languages']) {
  const valid = data.filter(x => x.name?.trim() && x.count > 0).sort((a,b) => b.count-a.count)
  const total = sum(valid.map(x => x.count))
  const languages = valid.map(x => ({name:x.name.trim(), percent:100*x.count/total}))
  const lead = languages[0]?.name
  const others = languages.slice(1).map(x => x.name).join('、')
  const languageHeading = !lead ? ['这一年写下的代码','都留在了仓库里'] : !others ? ['一整年下来',`都在写 ${lead}`] : languages.length <= 3 ? [`主力用 ${lead}`,`也常搭配 ${languages[1].name}`] : [`写过 ${languages.length} 种语言`,`最常用 ${lead}`]
  const languageNote = !lead ? '' : !others ? `一整年都在和 ${lead} 打交道，想必你对它已经熟门熟路了。` : `在用过的 ${languages.length} 种语言里，${lead} 的频率最高，想必你为了掌握它花了不少时间和心思。`
  const secondaryNote = others ? `遇到合拍的场景，你也会顺手拉上 ${others} 一起帮忙。` : ''
  return { languages, lead, languageHeading, languageNote, secondaryNote }
}

const labels = { collaboration:'开源协作', community:'社区关注', delivery:'版本交付', maker:'独立建仓', depth:'单仓深耕', light:'轻度记录', general:'年度记录' }
type Focus = keyof typeof labels

export function narrative(r: Report) {
  const { commits: c, pullRequests: pr, mergedPullRequests: merged, issues, releases, createdRepositories: created } = r.totals
  const { followers, public_repos: published } = r.user
  const cycle = rhythm(r.months, r.longestStreak)
  const day = formatDay(r.mostActiveDate, r.year)
  const hour = r.hours.some(Boolean) ? r.hours.indexOf(Math.max(...r.hours)) : -1
  const repos = r.repos.filter(x => x.commits > 0).sort((a,b) => b.commits - a.commits)
  const repoTotal = sum(repos.map(x => x.commits))
  const top = repos[0]?.name?.trim()
  const share = ratio(repos[0]?.commits || 0, repoTotal)
  const percent = Math.round(share * 100)
  const language = languageCopy(r.languages)
  const lead = language.lead

  // Threshold bonuses outweigh small differences in raw activity across dimensions.
  const scores = {
    collaboration: (merged >= 3 ? 100 : 0) + 8*log(merged) + 4*log(pr) + 3*log(issues),
    community: (followers >= 20 ? pr < 3 ? 100 : 55 : 0) + 4*log(followers) + 2*log(published),
    delivery: releases ? 100 + 8*log(releases) : 0,
    maker: created ? (c >= 50 && created >= 3 ? 70 : 0) + 3*log(c) + 6*log(created) : 0,
    depth: (share >= .45 ? 65 : 0) + 30*share,
    light: c < 30 && pr < 3 && merged < 3 && !releases && followers < 20 ? 99 : 0,
  }
  type Dimension = keyof typeof scores
  const ranked = (Object.keys(scores) as Dimension[]).filter(k => scores[k] > 0).sort((a,b) => scores[b]-scores[a])
  // A secondary signal need not qualify for the corresponding headline claim.
  const eligible = { collaboration: merged > 0, community: followers >= 20, delivery: !!releases,
    maker: c > 0 && created >= 3, depth: share >= .45, light: c > 0 && !!(day || cycle.month) }
  const first: Focus = ranked.find(k => eligible[k]) ?? 'general'
  const highlights = ranked.filter(k => k !== first).slice(0,2)
  const general = `全年 ${c} 次提交，分布在 ${cycle.active} 个月里。大改动和小修补，都在这儿了。`
  const captions = {
    collaboration: `今年有 ${merged} 个 PR 合进了别人的仓库，你的代码帮到了更多人。`,
    community: `${published} 个公开仓库收获了 ${followers} 位关注者，写下的东西一直有人在看。`,
    delivery: `这一年一共发了 ${releases} 个正式版本，把阶段成果稳稳交了出去。`,
    maker: `今年提交了 ${c} 次，新建了 ${created} 个仓库，不少想法都开始动工了。`,
    depth: top ? `${top} 占了今年 ${percent}% 的提交，大部分精力都花在了这个项目上。` : general,
    light: `今年一共推了 ${c} 次代码，GitHub 上安静的日子大概都在忙别的事。`,
    general,
  }
  const metrics = {
    merged: [merged,'合并 PR','个 PR 被合并'], pr: [pr,'创建 PR'], issues: [issues,'提出 Issue'],
    followers: [followers,'关注者','位关注者'], published: [published,'公开仓库'],
    releases: [releases,'正式发版','个正式版本'], commits: [c,'年度总提交','次提交'], created: [created,'新建仓库'],
    streak: [r.longestStreak,'最长连续提交'], share: [percent,'首位仓库提交占比'], active: [cycle.active,'活跃月份'],
  } as const
  type Metric = keyof typeof metrics
  const orders: Record<Focus, Metric[]> = {
    collaboration: ['merged','pr','issues','commits'], community: ['followers','published','commits','created'],
    delivery: ['releases','commits'], maker: ['commits','created'], depth: ['commits','share'],
    light: ['commits','active'], general: ['commits'],
  }
  const heroKey = first === 'collaboration' ? 'merged' : first === 'community' ? 'followers' : first === 'delivery' ? 'releases' : 'commits'
  const [value,label,unit] = metrics[heroKey]
  const secondary = highlights.map(k => orders[k].find(key => !orders[first].includes(key) && metrics[key][0] > 0))
  const keys = new Set([...orders[first], ...secondary, 'streak','created','active','share','published','followers'] as const)
  const stats = [...keys].filter((k): k is Metric => !!k && k !== heroKey && metrics[k][0] > 0).slice(0,4)
    .map(k => ({ label: metrics[k][1], value: metrics[k][0].toLocaleString('zh-CN') + (k === 'share' ? '%' : k === 'streak' ? ' 天' : '') }))

  const facts = {
    merged: ['合并 PR 数', merged], repo: ['年度主战场仓库名', top], day: ['最忙的一天', day],
    followers: ['关注者数', followers], published: ['公开仓库数', published], language: ['主力语言', lead],
    releases: ['正式发版数', releases], streak: ['最长连续提交天数', r.longestStreak && `${r.longestStreak} 天`],
    commits: ['年度总提交数', c], month: ['最活跃月份', cycle.month], created: ['新建仓库数', created],
    pr: ['创建 PR 数', pr], issues: ['提出 Issue 数', issues], active: ['活跃月份', cycle.active],
  } as const
  type Fact = keyof typeof facts
  const personal: Fact[] = ['repo','day','streak']
  const priorities: Record<Focus, Fact[]> = {
    collaboration: ['merged','repo','day'], community: ['followers','published','language'], delivery: ['releases','repo','day'],
    maker: personal, depth: personal, general: personal, light: ['commits','month','language'],
  }
  const candidates = new Set([...priorities[first], ...highlights.flatMap(k => priorities[k]), ...Object.keys(facts) as Fact[]])
  const archive = [...candidates].filter(k => facts[k][1]).slice(0,3).map(k => ({label: facts[k][0], value: facts[k][1]}))
  const intro = top && share >= .45 ? `今年碰过不少仓库，花时间最多的还是 ${top}。`
    : created >= 5 ? `今年新开了 ${created} 个仓库，平时打交道最多的还是下面这几个。`
    : '按提交次数排下来，今年最常打开的几个仓库都在下面。'
  return { scores, first, highlights, cycle, day, ...formatPeakHour(hour), kicker: labels[first],
    hero: { value,label,unit }, stats, caption: captions[first], repos: repos.filter(x => x.name?.trim()), repoTotal, intro,
    ...language, archive, title: `${r.year} 年度档案卡`,
    command: `git commit -m "${r.year} done"`, ending: ['今年的记录就到这里','明年再接着往下写'] }
}
